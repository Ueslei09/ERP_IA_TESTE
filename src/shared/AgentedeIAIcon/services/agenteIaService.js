const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

const AGENTE_IA_API_PATH =
  import.meta.env.VITE_AGENTE_IA_API_PATH || "/api/v1/agente-ia/chat";

function obterTokenSessao() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("erp_ia_token") ||
    localStorage.getItem("erp_jwt_token") ||
    localStorage.getItem("token") ||
    sessionStorage.getItem("erp_ia_token") ||
    sessionStorage.getItem("erp_jwt_token") ||
    ""
  );
}

function lerJsonStorage(chaves) {
  if (typeof window === "undefined") return null;
  for (const chave of chaves) {
    const bruto = localStorage.getItem(chave) || sessionStorage.getItem(chave);
    if (!bruto) continue;
    try {
      return JSON.parse(bruto);
    } catch {
      // ignora JSON inválido
    }
  }
  return null;
}

export function obterConfigMidiaAgenteIa() {
  return {
    tipo: "icon", // "icon" | "image" | "gif" | "video"
    iconeBootstrap: "bi-robot",
    iconeSecundarioErp: "bi-cpu-fill",
    src: "",
    alt: "Agente de IA do ERP",
    titulo: "Agente IA ERP",
    subtitulo: "Assistente inteligente do ERP",
    rotaAgente: "/agente-ia",
  };
}

export function usuarioDepartamentoPermiteIa(usuario = null) {
  const alvo = usuario || lerJsonStorage(["erp_ia_user", "erp_user", "user"]);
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

export function obterPermissaoLocalIa() {
  const sessaoIaSalva = lerJsonStorage([
    "erp_ia_sessao",
    "erp_sessao_ia",
    "ia_sessao",
  ]);
  if (sessaoIaSalva && typeof sessaoIaSalva.habilitada === "boolean") {
    return sessaoIaSalva.habilitada;
  }

  const loginResult = lerJsonStorage(["erp_login_result", "auth_result"]);
  if (loginResult?.ia && typeof loginResult.ia.habilitada === "boolean") {
    return loginResult.ia.habilitada;
  }

  const usuario = lerJsonStorage(["erp_ia_user", "erp_user", "user"]);
  return usuarioDepartamentoPermiteIa(usuario);
}

export async function consultarSessaoIaAtivaBackend() {
  const token = obterTokenSessao();
  if (!token) return false;

  try {
    const resp = await fetch(`${API_BASE_URL}/api/auth/ia/sessao-ativa`, {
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
}) {
  const token = obterTokenSessao();

  const resposta = await fetch(`${API_BASE_URL}${AGENTE_IA_API_PATH}`, {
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