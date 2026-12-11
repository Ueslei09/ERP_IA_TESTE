const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export const NOTIFICACOES_COBRANCA_ROUTES = {
  home: "/home",
  notificacoesCobranca: "/financeiro/notificacoes-cobranca",
};

export const NOTIFICACOES_COBRANCA_ENDPOINTS = {
  base: "/api/v1/financeiro/notificacoes-cobranca",
  clientes: "/api/v1/financeiro/notificacoes-cobranca/clientes",
  templates: "/api/v1/financeiro/notificacoes-cobranca/templates",
  envios: "/api/v1/financeiro/notificacoes-cobranca/envios",
  enviarTeste: "/api/v1/financeiro/notificacoes-cobranca/enviar-teste",
  dispararAutomatico: "/api/v1/financeiro/notificacoes-cobranca/disparar-automatico",
  detalhe: (id) => `/api/v1/financeiro/notificacoes-cobranca/${id}`,
};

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

function lerTenantDoJwt(token) {
  if (!token || typeof window === "undefined") return "";
  try {
    const partes = String(token).split(".");
    if (partes.length < 2) return "";
    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64));
    const id =
      json?.tenant_id ??
      json?.tenantId ??
      json?.empresa_id ??
      json?.empresaId ??
      json?.id_tenant ??
      json?.user_metadata?.tenant_id ??
      "";
    return id ? String(id).trim() : "";
  } catch {
    return "";
  }
}

function obterTenantIdSessao() {
  if (typeof window === "undefined") return "";

  const direto =
    localStorage.getItem("erp_tenant_id") ||
    localStorage.getItem("tenant_id") ||
    localStorage.getItem("empresa_id") ||
    sessionStorage.getItem("erp_tenant_id") ||
    sessionStorage.getItem("tenant_id") ||
    sessionStorage.getItem("empresa_id");

  if (direto) return String(direto).trim();

  for (const chave of ["erp_user", "usuario", "user", "sessao_erp"]) {
    const raw = localStorage.getItem(chave) || sessionStorage.getItem(chave);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const id =
        parsed?.tenant_id ??
        parsed?.tenantId ??
        parsed?.empresa_id ??
        parsed?.empresaId;
      if (id) return String(id).trim();
    } catch {
      // ignora valores não-JSON
    }
  }

  const doToken = lerTenantDoJwt(obterTokenSessao());
  if (doToken) return doToken;

  if (import.meta.env.DEV && import.meta.env.VITE_DEFAULT_TENANT_ID) {
    return String(import.meta.env.VITE_DEFAULT_TENANT_ID).trim();
  }

  return "";
}

async function requisicao(caminho, opcoes = {}) {
  const token = obterTokenSessao();
  const tenantId = obterTenantIdSessao();

  const resposta = await fetch(`${API_BASE_URL}${caminho}`, {
    ...opcoes,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(tenantId ? { "x-tenant-id": tenantId } : {}),
      ...(opcoes.headers || {}),
    },
  });

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados?.message || `Erro HTTP ${resposta.status}`);
  }
  return dados;
}

export const notificacoesCobrancaService = {
  routes: NOTIFICACOES_COBRANCA_ROUTES,
  endpoints: NOTIFICACOES_COBRANCA_ENDPOINTS,

  async listar(busca = "") {
    const qs = busca ? `?busca=${encodeURIComponent(String(busca).trim())}` : "";
    const dados = await requisicao(`${NOTIFICACOES_COBRANCA_ENDPOINTS.base}${qs}`);
    return dados?.items || [];
  },

  async buscarClientes(busca = "") {
    const qs = busca ? `?busca=${encodeURIComponent(String(busca).trim())}` : "";
    const dados = await requisicao(`${NOTIFICACOES_COBRANCA_ENDPOINTS.clientes}${qs}`);
    return dados?.items || [];
  },

  async listarTemplates() {
    const dados = await requisicao(NOTIFICACOES_COBRANCA_ENDPOINTS.templates);
    return dados?.items || [];
  },

  async listarEnvios(limite = 30) {
    const qs = limite ? `?limite=${encodeURIComponent(String(limite))}` : "";
    const dados = await requisicao(`${NOTIFICACOES_COBRANCA_ENDPOINTS.envios}${qs}`);
    return dados?.items || [];
  },

  async salvar(payload) {
    const dados = await requisicao(NOTIFICACOES_COBRANCA_ENDPOINTS.base, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return dados?.item;
  },

  async enviarEmailCobranca(payload = {}) {
    const dados = await requisicao(NOTIFICACOES_COBRANCA_ENDPOINTS.enviarTeste, {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        enviar_email: true,
        enviar_whatsapp: false,
      }),
    });
    return dados?.envios || [];
  },

  async enviarWhatsappCobranca(payload = {}) {
    const dados = await requisicao(NOTIFICACOES_COBRANCA_ENDPOINTS.enviarTeste, {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        enviar_whatsapp: true,
        enviar_email: false,
      }),
    });
    return dados?.envios || [];
  },

  async dispararAutomatico() {
    return requisicao(NOTIFICACOES_COBRANCA_ENDPOINTS.dispararAutomatico, {
      method: "POST",
    });
  },

  async excluir(id) {
    return requisicao(NOTIFICACOES_COBRANCA_ENDPOINTS.detalhe(id), {
      method: "DELETE",
    });
  },
};

