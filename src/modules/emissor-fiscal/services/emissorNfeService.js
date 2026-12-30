const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export const EMISSOR_NFE_ROUTES = {
  home: "/",
  emissorNfe: "/fiscal/nfe",
};

export const EMISSOR_NFE_ENDPOINTS = {
  listarNotas: "/api/v1/fiscal/nfe",
  emitirNfe: "/api/v1/fiscal/nfe/emitir",
  buscarClientes: "/api/v1/fiscal/nfe/clientes",
  listarProdutos: "/api/v1/fiscal/nfe/produtos",
  listarFuncionarios: "/api/v1/funcionarios",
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

export function obterTenantIdSessao() {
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

function normalizarIdOpcional(valor) {
  if (valor === "" || valor === null || valor === undefined) return null;
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const emissorNfeService = {
  routes: EMISSOR_NFE_ROUTES,
  endpoints: EMISSOR_NFE_ENDPOINTS,

  async listarProdutos(termo = "") {
    const params = new URLSearchParams();
    if (String(termo || "").trim()) {
      params.set("q", String(termo).trim());
    }
    const qs = params.toString();
    const caminho = qs
      ? `${EMISSOR_NFE_ENDPOINTS.listarProdutos}?${qs}`
      : EMISSOR_NFE_ENDPOINTS.listarProdutos;

    const dados = await requisicao(caminho);
    return dados?.items || dados?.produtos || [];
  },

  async buscarClientes(termo = "") {
    const params = new URLSearchParams();
    if (String(termo || "").trim()) {
      params.set("q", String(termo).trim());
    }
    const qs = params.toString();
    const caminho = qs
      ? `${EMISSOR_NFE_ENDPOINTS.buscarClientes}?${qs}`
      : EMISSOR_NFE_ENDPOINTS.buscarClientes;

    const dados = await requisicao(caminho);
    return dados?.items || dados?.clientes || [];
  },

  async listarVendedores() {
    try {
      const dados = await requisicao(`${EMISSOR_NFE_ENDPOINTS.listarFuncionarios}?ativo=true`);
      const lista = Array.isArray(dados?.items)
        ? dados.items
        : Array.isArray(dados)
          ? dados
          : [];
      return lista.filter((f) => f.ativo !== false);
    } catch {
      return [];
    }
  },

  async listarNotas() {
    const dados = await requisicao(EMISSOR_NFE_ENDPOINTS.listarNotas);
    return dados?.items || [];
  },

  async emitirNfe(payload = {}) {
    const funcionarioId = normalizarIdOpcional(
      payload?.funcionario_id ?? payload?.vendedor_id
    );

    const corpo = {
      ...payload,
      cliente_id: normalizarIdOpcional(payload?.cliente_id),
      funcionario_id: funcionarioId,
      vendedor_id: funcionarioId,
    };

    const dados = await requisicao(EMISSOR_NFE_ENDPOINTS.emitirNfe, {
      method: "POST",
      body: JSON.stringify(corpo),
    });
    return dados?.item || dados;
  },
};