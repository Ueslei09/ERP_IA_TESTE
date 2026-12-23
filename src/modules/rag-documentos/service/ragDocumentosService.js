const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/+$/, "");

function lerStorage(chave) {
  return (
    window.localStorage?.getItem(chave) ||
    window.sessionStorage?.getItem(chave) ||
    ""
  );
}

function decodificarJwtPayload(token) {
  if (!token || typeof token !== "string") return {};
  try {
    const partes = token.split(".");
    if (partes.length !== 3) return {};
    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded)) || {};
  } catch {
    return {};
  }
}

function obterUsuarioStorage() {
  const chavesJson = ["usuario", "user", "erp_user", "erp_usuario", "auth_user"];
  for (const chave of chavesJson) {
    const raw = lerStorage(chave);
    if (!raw) continue;
    try {
      const obj = JSON.parse(raw);
      if (obj && typeof obj === "object") {
        return obj.user || obj.usuario || obj;
      }
    } catch {
      // ignora JSON inválido
    }
  }
  return {};
}

function headersBase(tenantId = "1", usuario = null) {
  const moverToken = lerStorage("mover_token");
  const erpIaToken = lerStorage("erp_ia_token");
  const token =
    moverToken ||
    erpIaToken ||
    lerStorage("erp_jwt_token") ||
    lerStorage("ia_jwt_token") ||
    lerStorage("token") ||
    "";

  const claimsMover = decodificarJwtPayload(moverToken);
  const claimsIa = decodificarJwtPayload(erpIaToken);
  const u = usuario || obterUsuarioStorage();

  const tenantResolvido =
    claimsIa?.tenantId ||
    claimsIa?.tenant_id ||
    u?.tenant_id ||
    u?.tenantId ||
    tenantId ||
    "1";

  const userId =
    u?.id ??
    u?.usuario_id ??
    u?.sub ??
    claimsMover?.id ??
    claimsMover?.userId ??
    claimsMover?.sub ??
    claimsIa?.userId ??
    claimsIa?.id ??
    claimsIa?.sub ??
    lerStorage("user_id") ??
    lerStorage("usuario_id");

  const userEmail =
    u?.email ??
    claimsMover?.email ??
    claimsIa?.email ??
    lerStorage("user_email") ??
    lerStorage("usuario_email");

  return {
    "X-Tenant-Id": String(tenantResolvido),
    ...(userId ? { "X-User-Id": String(userId).trim() } : {}),
    ...(userEmail ? { "X-User-Email": String(userEmail).trim().toLowerCase() } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const ragDocumentosService = {
  async listar(tenantId = "1", usuario = null) {
    const resp = await fetch(`${API_BASE}/api/v1/rag/documentos`, {
      headers: headersBase(tenantId, usuario),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.message || `Erro HTTP ${resp.status}`);
    return data.items || [];
  },

  uploadComProgresso({ file, titulo, assunto, tenantId = "1", usuario = null, onProgresso }) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE}/api/v1/rag/documentos`);

      const hdrs = headersBase(tenantId, usuario);
      Object.entries(hdrs).forEach(([k, v]) => xhr.setRequestHeader(k, v));

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && typeof onProgresso === "function") {
          onProgresso(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        const data = (() => {
          try { return JSON.parse(xhr.responseText || "{}"); } catch { return {}; }
        })();
        if (xhr.status >= 200 && xhr.status < 300) resolve(data.item);
        else reject(new Error(data?.message || `Erro HTTP ${xhr.status}`));
      };

      xhr.onerror = () => reject(new Error("Falha de rede no upload do PDF."));

      const fd = new FormData();
      fd.append("file", file);
      if (titulo) fd.append("titulo", titulo);
      if (assunto) fd.append("assunto", assunto);
      xhr.send(fd);
    });
  },

  async patch(documentoId, patch, tenantId = "1", usuario = null) {
    const resp = await fetch(`${API_BASE}/api/v1/rag/documentos/${documentoId}`, {
      method: "PATCH",
      headers: { ...headersBase(tenantId, usuario), "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.message || `Erro HTTP ${resp.status}`);
    return data.item;
  },

  async excluir(documentoId, tenantId = "1", usuario = null) {
    const resp = await fetch(`${API_BASE}/api/v1/rag/documentos/${documentoId}`, {
      method: "DELETE",
      headers: headersBase(tenantId, usuario),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.message || `Erro HTTP ${resp.status}`);
    return data;
  },
};