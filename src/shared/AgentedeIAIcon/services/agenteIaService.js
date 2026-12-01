const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

const AGENTE_IA_API_PATH =
  import.meta.env.VITE_AGENTE_IA_API_PATH || "/api/v1/agente-ia/chat";

const AGENTE_IA_SESSAO_PATH =
  import.meta.env.VITE_AGENTE_IA_SESSAO_PATH || "/api/auth/ia/sessao-ativa";

const CHAVES_TOKEN_PADRAO = [
  "agente_ia_token",
  "erp_ia_token",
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

function lerValorStorage(chaves = []) {
  if (typeof window === "undefined") return "";
  for (const chave of chaves) {
    if (!chave) continue;
    const valor = localStorage.getItem(chave) || sessionStorage.getItem(chave);
    if (valor) return valor;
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

export function obterTokenSessao(config = {}) {
  const chavesExtras = Array.isArray(config.chavesToken)
    ? config.chavesToken
    : [];
  return lerValorStorage([...chavesExtras, ...CHAVES_TOKEN_PADRAO]);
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

  if (alvo.ia && typeof alvo.ia.habilitada === "boolean") {
    return alvo.ia.habilitada;
  }

  const dept = alvo.departamento || {};
  const flag =
    alvo.departamento_permite_ia ??
    alvo.permite_ia_departamento ??
    alvo.permite_ia ??
    alvo.ia_habilitada ??
    alvo.pode_usar_ia ??
    alvo.usar_agente_ia ??
    dept.permite_ia ??
    dept.ia_habilitada ??
    dept.pode_usar_ia ??
    dept.permissao_ia ??
    dept.usar_agente_ia;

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
  if (sessaoIaSalva && typeof sessaoIaSalva.habilitada === "boolean") {
    return sessaoIaSalva.habilitada;
  }

  const loginResult = lerJsonStorage([
    ...(Array.isArray(config.chavesLogin) ? config.chavesLogin : []),
    "erp_login_result",
    "auth_result",
  ]);
  if (loginResult?.ia && typeof loginResult.ia.habilitada === "boolean") {
    return loginResult.ia.habilitada;
  }

  return usuarioDepartamentoPermiteIa(null, config);
}

export async function consultarSessaoIaAtivaBackend(config = {}) {
  const token = config.token || obterTokenSessao(config);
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
    return Boolean(data?.habilitada);
  } catch {
    return false;
  }
}

export async function enviarMensagemAgenteIa({
  mensagem,
  historico = [],
  contextoRota = "",
  config = {},
}) {
  const token = config.token || obterTokenSessao(config);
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