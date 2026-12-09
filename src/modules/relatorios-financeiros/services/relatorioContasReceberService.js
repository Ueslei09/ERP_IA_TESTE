import { contasReceberService } from "@/modules/contas-receber/services/contasReceberService.js";

export const RELATORIOS_CONTAS_RECEBER_ROUTES = {
  contasReceber: "/relatorios/contas-a-receber",
};

function lerTenantDoJwt(token) {
  if (!token || typeof window === "undefined") return null;
  try {
    const partes = String(token).split(".");
    if (partes.length < 2) return null;
    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64));
    const id =
      json?.tenantId ??
      json?.tenant_id ??
      json?.empresaId ??
      json?.empresa_id;
    return id ? Number(id) : null;
  } catch {
    return null;
  }
}

export function obterTenantIdRelatorio() {
  if (typeof window === "undefined") return null;

  const direto =
    localStorage.getItem("erp_tenant_id") ||
    localStorage.getItem("tenant_id") ||
    localStorage.getItem("empresa_id") ||
    sessionStorage.getItem("erp_tenant_id") ||
    sessionStorage.getItem("tenant_id");

  if (direto && Number(direto) > 0) return Number(direto);

  const token =
    localStorage.getItem("erp_ia_token") ||
    localStorage.getItem("erp_jwt_token") ||
    localStorage.getItem("token") ||
    sessionStorage.getItem("erp_ia_token") ||
    sessionStorage.getItem("erp_jwt_token") ||
    "";

  return lerTenantDoJwt(token);
}

function normalizarItemRelatorio(item) {
  const clienteObj = Array.isArray(item?.clientes)
    ? item.clientes[0]
    : item?.clientes;

  const clienteNome =
    item?.cliente_nome ||
    clienteObj?.nome_completo ||
    (item?.cliente_id ? `Cliente #${item.cliente_id}` : "Sem cliente");

  return {
    ...item,
    cliente_nome: clienteNome,
    cliente_cpf_cnpj: item?.cliente_cpf_cnpj || clienteObj?.cpf_cnpj || null,
  };
}

export const relatorioContasReceberService = {
  async listarDadosRelatorio({
    tenantId,
    status = "todos",
    busca = "",
    cliente_nome = "",
    cliente_id = null,
  } = {}) {
    const idTenant = Number(tenantId || obterTenantIdRelatorio());
    if (!Number.isInteger(idTenant) || idTenant <= 0) {
      throw new Error("tenant_id não encontrado na sessão.");
    }

    const resp = await contasReceberService.listar(String(idTenant), {
      status: status === "todos" ? "TODOS" : status,
      busca,
      cliente_nome,
      cliente_id,
    });

    const items = Array.isArray(resp?.items)
      ? resp.items.map(normalizarItemRelatorio)
      : [];
    const resumo = resp?.resumo || {
      total_original: 0,
      total_recebido: 0,
      total_aberto: 0,
    };

    return { items, resumo };
  },
};