import { obterTenantIdSessao } from "@/modules/emissor-fiscal/services/emissorNfeService.js";

export const CRM_ROUTES = {
  dashboard: "/crm",
};

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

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

function resolverTenantId() {
  if (typeof obterTenantIdSessao === "function") {
    const id = obterTenantIdSessao();
    if (id) return String(id).trim();
  }
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("erp_tenant_id") ||
    localStorage.getItem("tenant_id") ||
    localStorage.getItem("empresa_id") ||
    sessionStorage.getItem("erp_tenant_id") ||
    sessionStorage.getItem("tenant_id") ||
    ""
  ).trim();
}

export const crmService = {
  async obterDashboard(filtros = {}) {
    const params = new URLSearchParams();
    for (const [chave, valor] of Object.entries(filtros || {})) {
      if (valor !== null && valor !== undefined && String(valor).trim() !== "") {
        params.set(chave, String(valor).trim());
      }
    }

    const qs = params.toString();
    const url = `${API_BASE_URL}/api/v1/crm/dashboard${qs ? `?${qs}` : ""}`;

    const token = obterTokenSessao();
    const tenantId = resolverTenantId();

    const resposta = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(tenantId ? { "x-tenant-id": tenantId } : {}),
      },
    });

    const dados = await resposta.json().catch(() => ({}));
    if (!resposta.ok || dados?.ok === false) {
      throw new Error(dados?.message || `Erro HTTP ${resposta.status}`);
    }
    return dados;
  },
};