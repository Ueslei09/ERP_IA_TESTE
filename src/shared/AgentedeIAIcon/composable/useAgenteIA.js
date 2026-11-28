import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  obterConfigMidiaAgenteIa,
  obterPermissaoLocalIa,
  consultarSessaoIaAtivaBackend,
  enviarMensagemAgenteIa,
} from "../services/agenteIaService.js";

export function useAgenteIa() {
  const route = useRoute();
  const router = useRouter();

  const configMidia = ref(obterConfigMidiaAgenteIa());
  const departamentoAutorizado = ref(obterPermissaoLocalIa());
  const painelAberto = ref(false);
  const enviando = ref(false);
  const entrada = ref("");
  const erro = ref("");

  let sincronizandoPromise = null;

  const mensagens = ref([
    {
      id: "boas-vindas",
      autor: "agente",
      texto: "Olá! Sou o Agente de IA do ERP. Como posso ajudar?",
    },
  ]);

  // Exibe fora do /login para validar o ícone na tela.
  // Quando quiser bloquear apenas para departamentos autorizados, descomente a linha abaixo:
  const podeExibirIcone = computed(() => {
    if (!departamentoAutorizado.value) return false;
    return route.name !== "login" && route.path !== "/login";
  });

  async function sincronizarPermissao() {
    if (sincronizandoPromise) {
      return sincronizandoPromise;
    }

    sincronizandoPromise = (async () => {
      try {
        const local = obterPermissaoLocalIa();
        departamentoAutorizado.value = local;

        const remota = await consultarSessaoIaAtivaBackend();
        const autorizado = Boolean(local || remota);
        departamentoAutorizado.value = autorizado;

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
  }

  function abrirRotaCompletaAgente() {
    painelAberto.value = false;
    router.push(configMidia.value.rotaAgente || "/agente-ia");
  }

  async function enviarPergunta() {
    const texto = String(entrada.value || "").trim();
    if (!texto || enviando.value) return;

    erro.value = "";
    mensagens.value.push({
      id: `u-${Date.now()}`,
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
      });

      mensagens.value.push({
        id: `a-${Date.now()}`,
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

  watch(
    () => route.fullPath,
    () => {
      sincronizarPermissao();
    }
  );

  onMounted(() => {
    sincronizarPermissao();
    window.addEventListener("storage", sincronizarPermissao);
    window.addEventListener("erp-session-updated", sincronizarPermissao);
  });

  onUnmounted(() => {
    window.removeEventListener("storage", sincronizarPermissao);
    window.removeEventListener("erp-session-updated", sincronizarPermissao);
  });

  return {
    configMidia,
    departamentoAutorizado,
    podeExibirIcone,
    painelAberto,
    enviando,
    entrada,
    erro,
    mensagens,
    sincronizarPermissao,
    alternarPainel,
    abrirRotaCompletaAgente,
    enviarPergunta,
  };
}