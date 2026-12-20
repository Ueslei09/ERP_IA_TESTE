import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  obterConfigMidiaAgenteIa,
  obterPermissaoLocalIa,
  consultarSessaoIaAtivaBackend,
  enviarMensagemAgenteIa,
  autocompletarIntencaoAgenteIa,
} from "../services/agenteIaService.js";

const STORAGE_CHAT_KEY = "agente_ia_mensagens_v1";
const LEGACY_STORAGE_CHAT_KEY = "erp_agente_ia_mensagens_v1";
const STORE_GLOBAL_KEY = "__AGENTE_IA_STORE_V1__";
const EVENTO_MSG_KEY = "agente-ia-mensagens-sync";
const EVENTO_SESSAO_KEY = "agente-ia-session-updated";
const EVENTO_SESSAO_LEGADO_KEY = "erp-session-updated";

const CHAVES_USUARIO_PERFIL = [
  "agente_ia_user",
  "erp_ia_user",
  "erp_user",
  "user",
];

const MENSAGEM_INICIAL = [
  {
    id: "boas-vindas",
    autor: "agente",
    texto: "Olá! Sou o Assistente de IA. Como posso ajudar?",
  },
];

function carregarMensagensSalvas() {
  if (typeof window === "undefined") return [...MENSAGEM_INICIAL];
  try {
    const bruto =
      window.sessionStorage?.getItem(STORAGE_CHAT_KEY) ||
      window.sessionStorage?.getItem(LEGACY_STORAGE_CHAT_KEY);
    if (!bruto) return [...MENSAGEM_INICIAL];
    const parsed = JSON.parse(bruto);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [...MENSAGEM_INICIAL];
  } catch {
    return [...MENSAGEM_INICIAL];
  }
}

function salvarMensagens(lista) {
  if (typeof window === "undefined") return;
  try {
    const serializado = JSON.stringify(lista);
    window.sessionStorage?.setItem(STORAGE_CHAT_KEY, serializado);
    window.sessionStorage?.setItem(LEGACY_STORAGE_CHAT_KEY, serializado);
    window.dispatchEvent(new CustomEvent(EVENTO_MSG_KEY));
  } catch {
    // ignora erro de quota ou storage indisponível
  }
}

function resolverPerfilAutocomplete(configCliente = {}) {
  if (configCliente?.perfil && String(configCliente.perfil).trim()) {
    return String(configCliente.perfil).trim();
  }
  if (typeof window === "undefined") return "usuario_erp";

  for (const chave of CHAVES_USUARIO_PERFIL) {
    const bruto =
      window.localStorage?.getItem(chave) ||
      window.sessionStorage?.getItem(chave);
    if (!bruto) continue;
    try {
      const obj = JSON.parse(bruto);
      const perfil =
        obj?.perfil ||
        obj?.role ||
        obj?.cargo ||
        obj?.departamento?.perfil ||
        "";
      if (typeof perfil === "string" && perfil.trim()) {
        return perfil.trim();
      }
    } catch {
      // ignora JSON inválido
    }
  }

  return "usuario_erp";
}

function normalizarSugestaoTexto(item) {
  if (typeof item === "string") return item.trim();
  if (!item || typeof item !== "object") return "";
  return String(
    item.texto ?? item.sugestao ?? item.label ?? item.titulo ?? ""
  ).trim();
}

function obterHostGlobal() {
  if (typeof window !== "undefined") return window;
  return globalThis;
}

function obterStoreCompartilhado() {
  const host = obterHostGlobal();
  if (!host[STORE_GLOBAL_KEY]) {
    const mensagens = ref(carregarMensagensSalvas());

    watch(
      mensagens,
      (lista) => {
        salvarMensagens(lista);
      },
      { deep: true }
    );

    host[STORE_GLOBAL_KEY] = {
      mensagens,
      painelAberto: ref(false),
      enviando: ref(false),
      erro: ref(""),
    };
  }
  return host[STORE_GLOBAL_KEY];
}

export function useAgenteIa(opcoes = {}) {
  const route = useRoute();
  const router = useRouter();
  const configCliente = opcoes.config || {};
  const mostrarPreloaderFn =
    typeof opcoes.mostrarPreloader === "function"
      ? opcoes.mostrarPreloader
      : null;
  const esconderPreloaderFn =
    typeof opcoes.esconderPreloader === "function"
      ? opcoes.esconderPreloader
      : null;

  const store = obterStoreCompartilhado();
  const mensagens = store.mensagens;
  const painelAberto = store.painelAberto;
  const enviando = store.enviando;
  const erro = store.erro;

  const configMidia = ref(obterConfigMidiaAgenteIa(configCliente));
  const departamentoAutorizado = ref(obterPermissaoLocalIa(configCliente));
  const entrada = ref("");
  const videoLiberado = ref(false);

  const sugestaoAutocomplete = ref("");
  const complementoAutocomplete = ref("");
  const sugestoesAutocomplete = ref([]);

  let sincronizandoPromise = null;
  let timerVideo = null;
  let timerAutocomplete = null;
  let abortAutocomplete = null;
  let seqAutocomplete = 0;
  let ignorarProximoWatchEntrada = false;

  const rotaAgenteNormalizada = computed(() => {
    const bruta = String(configMidia.value?.rotaAgente || "/agente-ia").trim();
    if (!bruta) return "/agente-ia";
    return bruta.startsWith("/") ? bruta : `/${bruta}`;
  });

  const podeExibirIcone = computed(() => {
    if (!departamentoAutorizado.value) return false;
    const rotaAtual = route.path || "";
    if (
      route.name === "login" ||
      rotaAtual.startsWith("/login") ||
      rotaAtual.startsWith(rotaAgenteNormalizada.value)
    ) {
      return false;
    }
    return true;
  });

  function limparTimerVideo() {
    if (timerVideo) {
      clearTimeout(timerVideo);
      timerVideo = null;
    }
  }

  function limparTimerAutocomplete() {
    if (timerAutocomplete) {
      clearTimeout(timerAutocomplete);
      timerAutocomplete = null;
    }
  }

  function abortarAutocompleteEmAndamento() {
    if (abortAutocomplete) {
      try {
        abortAutocomplete.abort();
      } catch {
        // ignora erro ao abortar
      }
      abortAutocomplete = null;
    }
  }

  function limparAutocomplete() {
    seqAutocomplete += 1;
    limparTimerAutocomplete();
    abortarAutocompleteEmAndamento();
    sugestaoAutocomplete.value = "";
    complementoAutocomplete.value = "";
    sugestoesAutocomplete.value = [];
  }

  function aceitarSugestaoAutocomplete(textoSugerido) {
    const alvo = normalizarSugestaoTexto(
      textoSugerido || sugestaoAutocomplete.value || ""
    );
    if (!alvo) return;
    ignorarProximoWatchEntrada = true;
    limparAutocomplete();
    entrada.value = alvo;
  }

  function limparConversa() {
    mensagens.value = [...MENSAGEM_INICIAL];
    erro.value = "";
    limparAutocomplete();
    salvarMensagens(mensagens.value);
  }

  async function sincronizarPermissao({ exibirPreloaderNaAtivacao = true } = {}) {
    if (sincronizandoPromise) {
      return sincronizandoPromise;
    }

    sincronizandoPromise = (async () => {
      try {
        const estadoAnterior = Boolean(departamentoAutorizado.value);
        const local = obterPermissaoLocalIa(configCliente);
        departamentoAutorizado.value = local;

        const remota = await consultarSessaoIaAtivaBackend(configCliente);
        const autorizado = Boolean(local || remota);
        departamentoAutorizado.value = autorizado;

        if (
          exibirPreloaderNaAtivacao &&
          !estadoAnterior &&
          autorizado &&
          !String(route.path || "").startsWith(rotaAgenteNormalizada.value) &&
          mostrarPreloaderFn
        ) {
          mostrarPreloaderFn({
            titulo: configMidia.value.titulo || "Assistente de IA",
            subtitulo: "Habilitando assistente...",
            iconeBootstrap: configMidia.value.iconeBootstrap || "bi-robot",
            duracaoMinimaMs: 200,
          });
          if (esconderPreloaderFn) {
            await esconderPreloaderFn();
          }
        }

        return autorizado;
      } finally {
        sincronizandoPromise = null;
      }
    })();

    return sincronizandoPromise;
  }

  function alternarPainel() {
    if (!podeExibirIcone.value) return;
    painelAberto.value = !painelAberto.value;
    erro.value = "";
    if (!painelAberto.value) {
      limparAutocomplete();
    }
  }

  async function abrirRotaCompletaAgente() {
    salvarMensagens(mensagens.value);
    painelAberto.value = false;
    limparAutocomplete();
    await router.push(rotaAgenteNormalizada.value);
  }

  async function enviarPergunta() {
    const texto = String(entrada.value || "").trim();
    if (!texto || enviando.value) return;

    erro.value = "";
    ignorarProximoWatchEntrada = true;
    limparAutocomplete();
    mensagens.value.push({
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      autor: "usuario",
      texto,
    });
    entrada.value = "";
    enviando.value = true;

    try {
      const historicoEnvio = mensagens.value.slice(-8).map((m) => ({
        role: m.autor === "usuario" ? "user" : "assistant",
        content: m.texto,
      }));

      const respostaTexto = await enviarMensagemAgenteIa({
        mensagem: texto,
        historico: historicoEnvio,
        contextoRota: route.fullPath,
        config: configCliente,
      });

      mensagens.value.push({
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        autor: "agente",
        texto:
          typeof respostaTexto === "string"
            ? respostaTexto
            : JSON.stringify(respostaTexto),
      });
    } catch (err) {
      erro.value = err?.message || "Erro ao consultar o Agente de IA.";
    } finally {
      enviando.value = false;
    }
  }

  watch(entrada, (novoTexto) => {
    if (ignorarProximoWatchEntrada) {
      ignorarProximoWatchEntrada = false;
      return;
    }

    limparTimerAutocomplete();
    abortarAutocompleteEmAndamento();

    const termo = String(novoTexto || "").trim();

    if (
      enviando.value ||
      termo.length < 2 ||
      typeof autocompletarIntencaoAgenteIa !== "function"
    ) {
      sugestaoAutocomplete.value = "";
      complementoAutocomplete.value = "";
      sugestoesAutocomplete.value = [];
      return;
    }

    const requisicaoAtual = ++seqAutocomplete;
    const controller =
      typeof AbortController !== "undefined" ? new AbortController() : null;
    abortAutocomplete = controller;

    timerAutocomplete = setTimeout(async () => {
      try {
        const data = await autocompletarIntencaoAgenteIa({
          query: novoTexto,
          perfil: resolverPerfilAutocomplete(configCliente),
          limite: configCliente.limiteAutocomplete || 4,
          contextoRota: route.fullPath,
          signal: controller?.signal,
          config: configCliente,
        });
        if (requisicaoAtual !== seqAutocomplete) return;

        const listaNormalizada = Array.isArray(data?.sugestoes)
          ? data.sugestoes.map(normalizarSugestaoTexto).filter(Boolean)
          : [];
        const principalNormalizada =
          normalizarSugestaoTexto(data?.sugestao_principal) ||
          listaNormalizada[0] ||
          "";

        sugestaoAutocomplete.value = principalNormalizada;
        complementoAutocomplete.value = principalNormalizada
          ? String(data?.complemento_restante || "")
          : "";
        sugestoesAutocomplete.value = listaNormalizada;
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (requisicaoAtual !== seqAutocomplete) return;
        sugestaoAutocomplete.value = "";
        complementoAutocomplete.value = "";
        sugestoesAutocomplete.value = [];
      } finally {
        if (abortAutocomplete === controller) {
          abortAutocomplete = null;
        }
      }
    }, 180);
  });

  const handleStorageSync = () =>
    sincronizarPermissao({ exibirPreloaderNaAtivacao: true });

  const handleMensagensSync = () => {
    const salvas = carregarMensagensSalvas();
    if (JSON.stringify(salvas) !== JSON.stringify(mensagens.value)) {
      mensagens.value = salvas;
    }
  };

  watch(
    podeExibirIcone,
    (visivel) => {
      limparTimerVideo();
      if (!visivel || configMidia.value.tipo !== "video") {
        videoLiberado.value = false;
        return;
      }

      timerVideo = setTimeout(() => {
        videoLiberado.value = true;
      }, 350);
    },
    { immediate: true }
  );

  watch(
    () => route.fullPath,
    (novoCaminho) => {
      handleMensagensSync();
      limparAutocomplete();
      if (String(novoCaminho || "").startsWith(rotaAgenteNormalizada.value)) {
        painelAberto.value = false;
      }
      sincronizarPermissao({ exibirPreloaderNaAtivacao: true });
    }
  );

  onMounted(() => {
    handleMensagensSync();
    sincronizarPermissao({ exibirPreloaderNaAtivacao: false });
    window.addEventListener("storage", handleStorageSync);
    window.addEventListener(EVENTO_SESSAO_KEY, handleStorageSync);
    window.addEventListener(EVENTO_SESSAO_LEGADO_KEY, handleStorageSync);
    window.addEventListener(EVENTO_MSG_KEY, handleMensagensSync);
  });

  onUnmounted(() => {
    limparTimerVideo();
    limparTimerAutocomplete();
    abortarAutocompleteEmAndamento();
    window.removeEventListener("storage", handleStorageSync);
    window.removeEventListener(EVENTO_SESSAO_KEY, handleStorageSync);
    window.removeEventListener(EVENTO_SESSAO_LEGADO_KEY, handleStorageSync);
    window.removeEventListener(EVENTO_MSG_KEY, handleMensagensSync);
  });

  return {
    configMidia,
    departamentoAutorizado,
    podeExibirIcone,
    videoLiberado,
    painelAberto,
    enviando,
    entrada,
    erro,
    mensagens,
    sugestaoAutocomplete,
    complementoAutocomplete,
    sugestoesAutocomplete,
    sincronizarPermissao,
    alternarPainel,
    abrirRotaCompletaAgente,
    limparConversa,
    enviarPergunta,
    limparAutocomplete,
    aceitarSugestaoAutocomplete,
  };
}