const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

function obterHeadersAuth() {
  const token =
    localStorage.getItem("erp_jwt_token") ||
    localStorage.getItem("auth_token") ||
    localStorage.getItem("token") ||
    sessionStorage.getItem("erp_jwt_token") ||
    "";

  const tenantId =
    localStorage.getItem("erp_tenant_id") ||
    sessionStorage.getItem("erp_tenant_id") ||
    "1";

  return {
    "Content-Type": "application/json",
    "X-Tenant-Id": String(tenantId),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const cadastroProdutosFrontService = {
  async listarProdutos({ busca = "", tipo_item = "todos", apenas_ativos = "" } = {}) {
    const params = new URLSearchParams();
    if (busca) params.set("busca", busca);
    if (tipo_item) params.set("tipo_item", tipo_item);
    if (apenas_ativos !== "") params.set("apenas_ativos", String(apenas_ativos));

    const query = params.toString();
    const url = `${API_BASE_URL}/api/v1/cadastro-produtos${query ? `?${query}` : ""}`;

    const resp = await fetch(url, {
      method: "GET",
      headers: obterHeadersAuth(),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.message || data?.error || "Falha ao carregar produtos.");
    }
    return data;
  },

  async salvarProduto(payload) {
    const idEditando = payload?.id ? Number(payload.id) : null;
    const url = idEditando
      ? `${API_BASE_URL}/api/v1/cadastro-produtos/${idEditando}`
      : `${API_BASE_URL}/api/v1/cadastro-produtos`;

    const resp = await fetch(url, {
      method: idEditando ? "PUT" : "POST",
      headers: obterHeadersAuth(),
      body: JSON.stringify(payload),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.message || data?.error || "Falha ao salvar produto.");
    }
    return data?.data || data;
  },

  async removerProduto(id) {
    const resp = await fetch(`${API_BASE_URL}/api/v1/cadastro-produtos/${id}`, {
      method: "DELETE",
      headers: obterHeadersAuth(),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.message || data?.error || "Falha ao excluir produto.");
    }
    return data;
  },
};