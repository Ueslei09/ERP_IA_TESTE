const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

const AGENTE_IA_API_PATH =
  import.meta.env.VITE_AGENTE_IA_API_PATH || "/api/v1/agente-ia/chat";

const AGENTE_IA_SESSAO_PATH =
  import.meta.env.VITE_AGENTE_IA_SESSAO_PATH || "/api/auth/ia/sessao-ativa";

const AGENTE_IA_AUTOCOMPLETE_PATH =
  import.meta.env.VITE_AGENTE_IA_AUTOCOMPLETE_PATH ||
  "/api/v1/erp/autocomplete";

const CHAVES_TOKEN_IA_PADRAO = [
  "agente_ia_token",
  "erp_ia_token",
];

const CHAVES_TOKEN_ERP_PADRAO = [
  "erp_jwt_token",
  "auth_token",
  "token",
];

const CHAVES_USUARIO_PADRAO = [
  "agente_ia_user",
  "erp_ia_user",
  "erp_user",
  "user",
];

const CHAVES_SESSAO_PADRAO = [
  "agente_ia_sessao",
  "erp_ia_sessao",
  "erp_sessao_ia",
  "ia_sessao",
];

const CHAVES_LOGIN_PADRAO = [
  "erp_login_result",
  "auth_result",
];

export const PALAVRAS_DOCUMENTO_RAG = [
  "politica",
  "troca",
  "devolucao",
  "garantia",
  "manual",
  "regra",
  "regras",
  "procedimento",
  "norma",
  "excecao",
  "vicio",
  "defeito",
  "documento",
  "pdf",
];

const FRASES_DOCUMENTO_RAG = [
  "qual e a politica de troca e devolucao",
  "politica de troca por preferencia ou conveniencia",
  "politica de garantia e excecoes",
  "procedimento para produto com defeito ou vicio",
  "como funciona a devolucao de compra",
  "regras e normas do manual em pdf",
  "consultar documento pdf de politica",
];

const INTENCOES_AUTOCOMPLETE_LOCAIS = [
  "dispara as notificacoes de resumo de venda",
  "disparar as notificacoes de resumo de venda",
  "dispara notificacoes de resumo de venda",
  "disparar notificacao de resumo de venda",
  "disparar robo de notificacoes",
  "dispara o robo de notificacoes",
  "executar robo de notificacoes",
  "executa o robo de notificacoes",
  "rodar robo de notificacoes",
  "roda o robo de notificacoes",
  "disparar resumo de vendas",
  "dispara o resumo de vendas",
  "enviar resumo de vendas agora",
  "executar agendamento de notificacao",
  "executar notificacoes do robo",
  "notificacoes do robo",
  "robo de notificacoes",
  ...PALAVRAS_DOCUMENTO_RAG,
  ...FRASES_DOCUMENTO_RAG,
];

function lerValorStorage(chaves = []) {
  if (typeof window === "undefined") return "";
  for (const chave of chaves) {
    if (!chave) continue;
    const valor =
      window.localStorage?.getItem(chave) ||
      window.sessionStorage?.getItem(chave);
    if (valor && String(valor).trim()) return String(valor).trim();
  }
  return "";
}

function lerJsonStorage(chaves = []) {
  const bruto = lerValorStorage(chaves);
  if (!bruto) return null;
  try {
    return JSON.parse(bruto);
  } catch {
    return null;
  }
}

function extrairTokenIaDeObjeto(obj) {
  if (!obj || typeof obj !== "object") return "";
  const candidato =
    obj.agente_ia_token ??
    obj.erp_ia_token ??
    obj.ia_token ??
    obj.ia?.token ??
    obj.ia?.access_token ??
    obj.sessao_ia?.token ??
    obj.sessao_ia?.access_token ??
    "";
  return typeof candidato === "string" ? candidato.trim() : "";
}

function extrairFlagAutorizacao(obj) {
  if (!obj || typeof obj !== "object") return undefined;

  const direta =
    obj.habilitada ??
    obj.ativo ??
    obj.ativa ??
    obj.autorizado ??
    obj.autorizada ??
    obj.permitido ??
    obj.permitida ??
    obj.permite_ia ??
    obj.ia_habilitada ??
    obj.pode_usar_ia ??
    obj.usar_agente_ia;

  if (typeof direta === "boolean") return direta;

  if (obj.ia && typeof obj.ia === "object") {
    const subIa =
      obj.ia.habilitada ??
      obj.ia.ativo ??
      obj.ia.autorizado ??
      obj.ia.permitido;
    if (typeof subIa === "boolean") return subIa;
  }

  if (obj.departamento && typeof obj.departamento === "object") {
    const subDept =
      obj.departamento.permite_ia ??
      obj.departamento.ia_habilitada ??
      obj.departamento.pode_usar_ia ??
      obj.departamento.permissao_ia ??
      obj.departamento.usar_agente_ia;
    if (typeof subDept === "boolean") return subDept;
  }

  return undefined;
}

function normalizarTextoAutocomplete(texto = "") {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function ehSugestaoDocumentoRag(texto = "") {
  const norm = normalizarTextoAutocomplete(texto);
  if (!norm) return false;
  const tokens = new Set(norm.split(/[^a-z0-9]+/).filter(Boolean));
  return PALAVRAS_DOCUMENTO_RAG.some((palavra) => tokens.has(palavra));
}

function extrairTextoSugestao(item) {
  if (typeof item === "string") return item.trim();
  if (!item || typeof item !== "object") return "";
  return String(
    item.texto ?? item.sugestao ?? item.label ?? item.titulo ?? ""
  ).trim();
}

function calcularComplementoRestante(query = "", sugestao = "") {
  const qNorm = normalizarTextoAutocomplete(query);
  const sNorm = normalizarTextoAutocomplete(sugestao);
  if (!qNorm || !sNorm) return "";
  if (sNorm.startsWith(qNorm)) {
    return sugestao.slice(Math.min(query.length, sugestao.length));
  }
  return "";
}

function buscarSugestoesLocais(query = "", limite = 4) {
  const qNorm = normalizarTextoAutocomplete(query);
  if (qNorm.length < 2) return [];

  const tokens = qNorm.split(" ").filter(Boolean);
  const prefixos = [];
  const contemFrase = [];
  const contemTokens = [];

  for (const frase of INTENCOES_AUTOCOMPLETE_LOCAIS) {
    const fNorm = normalizarTextoAutocomplete(frase);
    if (fNorm.startsWith(qNorm)) {
      prefixos.push(frase);
    } else if (fNorm.includes(qNorm)) {
      contemFrase.push(frase);
    } else if (tokens.every((t) => fNorm.includes(t))) {
      contemTokens.push(frase);
    }
  }

  const unicos = [];
  const vistos = new Set();
  for (const item of [...prefixos, ...contemFrase, ...contemTokens]) {
    const chave = normalizarTextoAutocomplete(item);
    if (!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    unicos.push(item);
    if (unicos.length >= Math.max(1, Number(limite || 4))) break;
  }

  return unicos;
}

export function obterTokenIaSessao(config = {}) {
  const chavesExtras = Array.isArray(config.chavesTokenIa)
    ? config.chavesTokenIa
    : [];
  const direto = lerValorStorage([...chavesExtras, ...CHAVES_TOKEN_IA_PADRAO]);
  if (direto) return direto;

  const chavesSessao = Array.isArray(config.chavesSessao)
    ? [...config.chavesSessao, ...CHAVES_SESSAO_PADRAO]
    : CHAVES_SESSAO_PADRAO;
  const sessaoJson = lerJsonStorage(chavesSessao);
  const tokenSessao = extrairTokenIaDeObjeto(sessaoJson);
  if (tokenSessao) return tokenSessao;

  const chavesLogin = Array.isArray(config.chavesLogin)
    ? [...config.chavesLogin, ...CHAVES_LOGIN_PADRAO]
    : CHAVES_LOGIN_PADRAO;
  const loginJson = lerJsonStorage(chavesLogin);
  return extrairTokenIaDeObjeto(loginJson);
}

export function obterTokenSessao(config = {}) {
  const chavesExtras = Array.isArray(config.chavesToken)
    ? config.chavesToken
    : [];
  return lerValorStorage([
    ...chavesExtras,
    ...CHAVES_TOKEN_IA_PADRAO,
    ...CHAVES_TOKEN_ERP_PADRAO,
  ]);
}

export function obterConfigMidiaAgenteIa(override = {}) {
  const tipoEnv = import.meta.env.VITE_AGENTE_IA_TIPO;
  const srcEnv = import.meta.env.VITE_AGENTE_IA_MIDIA_SRC;
  const posterEnv = import.meta.env.VITE_AGENTE_IA_POSTER_SRC;

  return {
    tipo: override.tipo || tipoEnv || (srcEnv ? "video" : "icon"),
    iconeBootstrap: override.iconeBootstrap || "bi-robot",
    iconeSecundarioErp: override.iconeSecundarioErp || "bi-cpu-fill",
    src: override.src ?? srcEnv ?? "/IA_icone 2.mp4",
    poster: override.poster ?? posterEnv ?? "/IA_imagem.jpg",
    alt:
      override.alt ||
      import.meta.env.VITE_AGENTE_IA_TITULO ||
      "Assistente de IA",
    titulo:
      override.titulo ||
      import.meta.env.VITE_AGENTE_IA_TITULO ||
      "Assistente de IA",
    subtitulo:
      override.subtitulo ||
      import.meta.env.VITE_AGENTE_IA_SUBTITULO ||
      "Relatórios e suporte inteligente",
    rotaAgente:
      override.rotaAgente ||
      import.meta.env.VITE_AGENTE_IA_ROTA ||
      "/agente-ia",
  };
}

export function usuarioDepartamentoPermiteIa(usuario = null, config = {}) {
  const chavesUsuario = Array.isArray(config.chavesUsuario)
    ? [...config.chavesUsuario, ...CHAVES_USUARIO_PADRAO]
    : CHAVES_USUARIO_PADRAO;

  const alvo = usuario || lerJsonStorage(chavesUsuario);
  if (!alvo) return false;

  const flag = extrairFlagAutorizacao(alvo);
  return Boolean(flag);
}

export function obterPermissaoLocalIa(config = {}) {
  if (typeof config.permitido === "boolean") {
    return config.permitido;
  }

  const chavesSessao = Array.isArray(config.chavesSessao)
    ? [...config.chavesSessao, ...CHAVES_SESSAO_PADRAO]
    : CHAVES_SESSAO_PADRAO;

  const sessaoIaSalva = lerJsonStorage(chavesSessao);
  const flagSessao = extrairFlagAutorizacao(sessaoIaSalva);
  if (typeof flagSessao === "boolean") {
    return flagSessao;
  }

  const loginResult = lerJsonStorage([
    ...(Array.isArray(config.chavesLogin) ? config.chavesLogin : []),
    ...CHAVES_LOGIN_PADRAO,
  ]);
  const flagLogin = extrairFlagAutorizacao(loginResult);
  if (typeof flagLogin === "boolean") {
    return flagLogin;
  }

  return usuarioDepartamentoPermiteIa(null, config);
}

export async function consultarSessaoIaAtivaBackend(config = {}) {
  const token =
    config.token ||
    lerValorStorage([...(config.chavesToken || []), ...CHAVES_TOKEN_ERP_PADRAO]) ||
    obterTokenIaSessao(config);
  if (!token) return false;

  const baseUrl = (config.apiBaseUrl || API_BASE_URL).replace(/\/+$/, "");
  const sessaoPath = config.sessaoPath || AGENTE_IA_SESSAO_PATH;

  try {
    const resp = await fetch(`${baseUrl}${sessaoPath}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!resp.ok) return false;
    const data = await resp.json().catch(() => ({}));
    const flag = extrairFlagAutorizacao(data);
    if (typeof flag === "boolean") return flag;
    return Boolean(data?.token || data?.access_token);
  } catch {
    return false;
  }
}

export async function autocompletarIntencaoAgenteIa({
  query = "",
  perfil = "usuario_erp",
  tenantId = "",
  limite = 4,
  signal,
  config = {},
} = {}) {
  const texto = String(query || "").trim();
  if (texto.length < 2) {
    return {
      query: query || "",
      sugestao_principal: null,
      complemento_restante: "",
      sugestoes: [],
    };
  }

  const limiteNum = Math.max(1, Number(limite || 4));
  const locais = buscarSugestoesLocais(texto, limiteNum);

  const tokenIa = config.tokenIa || obterTokenIaSessao(config);
  const baseUrl = (
    config.autocompleteBaseUrl ||
    config.apiBaseUrl ||
    API_BASE_URL
  ).replace(/\/+$/, "");
  const path = config.autocompletePath || AGENTE_IA_AUTOCOMPLETE_PATH;

  const tenantEfetivo = String(tenantId || config.tenantId || "").trim();
  const params = new URLSearchParams({
    q: query,
    perfil,
    limite: String(limiteNum),
  });
  if (tenantEfetivo) {
    params.set("tenant_id", tenantEfetivo);
  }

  let remoto = {
    query,
    sugestao_principal: null,
    complemento_restante: "",
    sugestoes: [],
  };

  try {
    const resposta = await fetch(`${baseUrl}${path}?${params.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(tokenIa ? { Authorization: `Bearer ${tokenIa}` } : {}),
      },
      signal,
    });

    if (resposta.ok) {
      remoto = await resposta.json().catch(() => remoto);
    }
  } catch (err) {
    if (err?.name === "AbortError") {
      throw err;
    }
  }

  const sugestoesRemotas = Array.isArray(remoto?.sugestoes)
    ? remoto.sugestoes.map(extrairTextoSugestao).filter(Boolean)
    : [];

  const combinadas = [];
  const vistos = new Set();

  for (const item of [...locais, ...sugestoesRemotas]) {
    const chave = normalizarTextoAutocomplete(item);
    if (!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    combinadas.push(item);
    if (combinadas.length >= limiteNum) break;
  }

  const sugestaoRemotaPrincipal = extrairTextoSugestao(remoto?.sugestao_principal);
  const sugestaoPrincipal =
    locais[0] || sugestaoRemotaPrincipal || combinadas[0] || null;

  const complementoRestante = sugestaoPrincipal
    ? calcularComplementoRestante(query, sugestaoPrincipal) ||
      (sugestaoPrincipal === sugestaoRemotaPrincipal
        ? String(remoto?.complemento_restante || "")
        : "")
    : "";

  return {
    query,
    sugestao_principal: sugestaoPrincipal,
    complemento_restante: complementoRestante,
    sugestoes: combinadas,
  };
}

export async function enviarMensagemAgenteIa({
  mensagem,
  historico = [],
  contextoRota = "",
  config = {},
}) {
  const token = config.token || obterTokenIaSessao(config);
  const baseUrl = (config.apiBaseUrl || API_BASE_URL).replace(/\/+$/, "");
  const chatPath = config.chatPath || AGENTE_IA_API_PATH;

  const resposta = await fetch(`${baseUrl}${chatPath}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      mensagem,
      historico,
      contexto_rota: contextoRota,
    }),
  });

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(
      dados?.message || dados?.error || `Erro HTTP ${resposta.status}`
    );
  }

  return dados?.resposta ?? dados?.reply ?? dados?.message ?? dados;
}