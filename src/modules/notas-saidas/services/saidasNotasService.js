// src/modules/comercial/saidas-notas/services/saidasNotasService.js
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export const SAIDAS_NOTAS_ROUTES = {
  home: "/home",
  saidasNotas: "/comercial/saidas-notas",
};

export const SAIDAS_NOTAS_ENDPOINTS = {
  base: "/api/v1/comercial/saidas-notas",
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

function obterTenantIdSessao() {
  if (typeof window === "undefined") return "";

  const chavesDiretas = [
    "erp_tenant_id",
    "tenant_id",
    "erp_empresa_id",
    "empresa_id",
    "empresaId",
  ];

  for (const chave of chavesDiretas) {
    const val = localStorage.getItem(chave) || sessionStorage.getItem(chave);
    if (val && String(val).trim()) return String(val).trim();
  }

  for (const chaveObj of ["erp_user", "usuario", "user", "sessao_erp", "erp_session"]) {
    const raw = localStorage.getItem(chaveObj) || sessionStorage.getItem(chaveObj);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const id =
        parsed?.tenant_id ??
        parsed?.empresa_id ??
        parsed?.empresa?.id ??
        parsed?.user?.tenant_id ??
        parsed?.user?.empresa_id;
      if (id) return String(id).trim();
    } catch {
      // ignora JSON inválido
    }
  }

  try {
    const token = obterTokenSessao();
    const partes = String(token).split(".");
    if (partes.length >= 2) {
      const json = JSON.parse(
        atob(partes[1].replace(/-/g, "+").replace(/_/g, "/"))
      );
      const id = json?.tenant_id ?? json?.empresa_id ?? json?.tenantId ?? json?.empresaId;
      if (id) return String(id).trim();
    }
  } catch {
    // ignora token malformado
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

export const saidasNotasService = {
  routes: SAIDAS_NOTAS_ROUTES,

  async listar() {
    const dados = await requisicao(SAIDAS_NOTAS_ENDPOINTS.base);
    return dados?.items || [];
  },
};