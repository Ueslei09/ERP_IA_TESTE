const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export const PLANO_CONTAS_CENTROS_CUSTO_ROUTES = {
  home: "/",
  cadastro: "/financeiro/plano-contas-centros-custo",
};

export const PLANO_CONTAS_CENTROS_CUSTO_ENDPOINTS = {
  listar: "/api/v1/financeiro/plano-contas-centros-custo",
  criarPlanoConta: "/api/v1/financeiro/plano-contas-centros-custo/planos-contas",
  criarCentroCusto: "/api/v1/financeiro/plano-contas-centros-custo/centros-custo",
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
      json?.user_metadata?.tenant_id;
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

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(tenantId ? { "x-tenant-id": tenantId } : {}),
    ...(opcoes.headers || {}),
  };

  const resposta = await fetch(`${API_BASE_URL}${caminho}`, {
    ...opcoes,
    headers,
  });

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados?.message || `Erro HTTP ${resposta.status}`);
  }
  return dados;
}

export const planoContasCentrosCustoService = {
  routes: PLANO_CONTAS_CENTROS_CUSTO_ROUTES,
  endpoints: PLANO_CONTAS_CENTROS_CUSTO_ENDPOINTS,

  async listarTudo() {
    const dados = await requisicao(PLANO_CONTAS_CENTROS_CUSTO_ENDPOINTS.listar);
    return {
      planosContas: dados?.planos_contas || [],
      centrosCusto: dados?.centros_custo || [],
    };
  },

  async criarPlanoConta(payload) {
    const dados = await requisicao(
      PLANO_CONTAS_CENTROS_CUSTO_ENDPOINTS.criarPlanoConta,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    return dados?.item || dados;
  },

  async criarCentroCusto(payload) {
    const dados = await requisicao(
      PLANO_CONTAS_CENTROS_CUSTO_ENDPOINTS.criarCentroCusto,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    return dados?.item || dados;
  },
};