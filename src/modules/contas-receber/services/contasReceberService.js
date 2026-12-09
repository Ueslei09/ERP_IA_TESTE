const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export const CONTAS_RECEBER_ROUTES = {
  home: "/home",
  contasReceber: "/financeiro/contas-a-receber",
};

export const CONTAS_RECEBER_ENDPOINTS = {
  base: "/api/v1/financeiro/contas-receber",
  baixar: (id) => `/api/v1/financeiro/contas-receber/${id}/baixar`,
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

function normalizarTitulo(item) {
  if (!item) return item;
  const clienteObj = Array.isArray(item.clientes)
    ? item.clientes[0]
    : item.clientes;

  const clienteNome =
    item.cliente_nome ||
    clienteObj?.nome_completo ||
    (item.cliente_id ? `Cliente #${item.cliente_id}` : "Sem cliente");

  return {
    ...item,
    cliente_nome: clienteNome,
    cliente_cpf_cnpj: item.cliente_cpf_cnpj || clienteObj?.cpf_cnpj || null,
  };
}

export const contasReceberService = {
  routes: CONTAS_RECEBER_ROUTES,
  endpoints: CONTAS_RECEBER_ENDPOINTS,

  async listar({ status = "TODOS", busca = "", cliente_nome = "" } = {}) {
    const params = new URLSearchParams();
    if (status && status !== "TODOS") {
      params.set("status", status);
    }
    if (String(busca || "").trim()) {
      params.set("busca", String(busca).trim());
    }
    if (String(cliente_nome || "").trim()) {
      params.set("cliente_nome", String(cliente_nome).trim());
    }
    const qs = params.toString() ? `?${params.toString()}` : "";
    const dados = await requisicao(`${CONTAS_RECEBER_ENDPOINTS.base}${qs}`);
    const items = Array.isArray(dados?.items)
      ? dados.items.map(normalizarTitulo)
      : [];

    return {
      items,
      resumo: dados?.resumo || {
        total_original: 0,
        total_recebido: 0,
        total_aberto: 0,
      },
    };
  },

  async criar(payload) {
    const dados = await requisicao(CONTAS_RECEBER_ENDPOINTS.base, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return normalizarTitulo(dados?.item);
  },

  async baixar(id, payload = {}) {
    const dados = await requisicao(CONTAS_RECEBER_ENDPOINTS.baixar(id), {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return normalizarTitulo(dados?.item);
  },
};