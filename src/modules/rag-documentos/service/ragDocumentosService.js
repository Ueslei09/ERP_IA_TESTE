const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/+$/, "");

function headersBase(tenantId = "1") {
  const token =
    window.localStorage?.getItem("erp_jwt_token") ||
    window.sessionStorage?.getItem("erp_jwt_token") ||
    "";
  return {
    "X-Tenant-Id": String(tenantId),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const ragDocumentosService = {
  async listar(tenantId = "1") {
    const resp = await fetch(`${API_BASE}/api/v1/rag/documentos`, {
      headers: headersBase(tenantId),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.message || `Erro HTTP ${resp.status}`);
    return data.items || [];
  },

  uploadComProgresso({ file, titulo, assunto, tenantId = "1", onProgresso }) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${API_BASE}/api/v1/rag/documentos`);

      const hdrs = headersBase(tenantId);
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

  async patch(documentoId, patch, tenantId = "1") {
    const resp = await fetch(`${API_BASE}/api/v1/rag/documentos/${documentoId}`, {
      method: "PATCH",
      headers: { ...headersBase(tenantId), "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.message || `Erro HTTP ${resp.status}`);
    return data.item;
  },

  async excluir(documentoId, tenantId = "1") {
    const resp = await fetch(`${API_BASE}/api/v1/rag/documentos/${documentoId}`, {
      method: "DELETE",
      headers: headersBase(tenantId),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.message || `Erro HTTP ${resp.status}`);
    return data;
  },
};