const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/+$/, "");

function headersAuth() {
  const token =
    localStorage.getItem("erp_jwt_token") ||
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

async function reqJson(path, options = {}) {
  const resp = await fetch(`${API_BASE_URL}${path}`, { ...options, headers: headersAuth() });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(data?.message || `Erro HTTP ${resp.status}`);
  return data;
}

export const notificacoesRoboFrontService = {
  async listarAgendamentos() {
    const d = await reqJson("/api/v1/notificacoes-robo/agendamentos");
    return d?.items || [];
  },
  async criarAgendamento(payload) {
    const d = await reqJson("/api/v1/notificacoes-robo/agendamentos", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return d?.item;
  },
  async atualizarAgendamento(id, payload) {
    const d = await reqJson(`/api/v1/notificacoes-robo/agendamentos/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return d?.item;
  },
  async excluirAgendamento(id) {
    return reqJson(`/api/v1/notificacoes-robo/agendamentos/${id}`, { method: "DELETE" });
  },
  async executarAgora(id) {
    return reqJson(`/api/v1/notificacoes-robo/agendamentos/${id}/executar-agora`, { method: "POST" });
  },
  async listarLogs(limite = 50) {
    const d = await reqJson(`/api/v1/notificacoes-robo/logs?limite=${limite}`);
    return d?.items || [];
  },
  async marcarLido(id) {
    const d = await reqJson(`/api/v1/notificacoes-robo/logs/${id}/lido`, { method: "PATCH" });
    return d?.item;
  },
};