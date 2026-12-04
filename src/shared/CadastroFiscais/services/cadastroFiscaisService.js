// src/shared/services/cadastrosFiscaisService.js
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

export function parsearListaNcmTexto(textoBruto = "") {
  const bruto = String(textoBruto || "").trim();
  if (!bruto) return [];

  function normalizarItem(item = {}) {
    const codigo = String(
      item.codigo ?? item.Codigo ?? item.ncm ?? item.NCM ?? ""
    )
      .replace(/\D/g, "")
      .slice(0, 8);

    const descricao = String(
      item.descricao ?? item.Descricao ?? item.nome ?? ""
    ).trim();

    const unidadeBruta = String(
      item.unidade_tributavel ??
        item.unidade ??
        item.Unidade ??
        item.unidadeTributavel ??
        "UN"
    ).trim();

    const unidade_tributavel = /^[A-Za-z]{1,6}$/.test(unidadeBruta)
      ? unidadeBruta.toUpperCase()
      : "UN";

    const aliquota_ipi_padrao = Number(
      item.aliquota_ipi_padrao ?? item.ipi ?? item.IPI ?? 0
    );

    return {
      codigo,
      descricao,
      unidade_tributavel,
      aliquota_ipi_padrao: Number.isFinite(aliquota_ipi_padrao)
        ? aliquota_ipi_padrao
        : 0,
    };
  }

  if (bruto.startsWith("[") || bruto.startsWith("{")) {
    const parsed = JSON.parse(bruto);
    const lista = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.itens)
      ? parsed.itens
      : Array.isArray(parsed?.Nomenclaturas)
      ? parsed.Nomenclaturas
      : [];

    return lista
      .map(normalizarItem)
      .filter((item) => item.codigo.length === 8 && item.descricao);
  }

  return bruto
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter(Boolean)
    .map((linha) => {
      const partes = linha.split(/[;|,\t]/).map((p) => p.trim());
      const codigo = (partes[0] || "").replace(/\D/g, "").slice(0, 8);

      const temUnidadeNaTerceiraColuna =
        partes.length >= 3 && /^[A-Za-z]{1,6}$/.test(partes[2] || "");

      const descricao = temUnidadeNaTerceiraColuna
        ? (partes[1] || "").trim()
        : partes.slice(1).join(" ").trim();

      const unidade_tributavel = temUnidadeNaTerceiraColuna
        ? partes[2].toUpperCase()
        : "UN";

      return {
        codigo,
        descricao,
        unidade_tributavel,
        aliquota_ipi_padrao: 0,
      };
    })
    .filter((item) => item.codigo.length === 8 && item.descricao);
}

export const cadastrosFiscaisService = {
  // NCM
  async listarNcm({ busca = "", todos = false } = {}) {
    const params = new URLSearchParams();
    if (busca) params.set("busca", busca);
    if (todos) params.set("todos", "true");
    const query = params.toString() ? `?${params.toString()}` : "";
    const dados = await requisicao(`/api/v1/fiscal/ncm${query}`);
    return dados?.items || [];
  },

  async salvarNcm(payload) {
    const metodo = payload?.id ? "PUT" : "POST";
    const rota = payload?.id
      ? `/api/v1/fiscal/ncm/${payload.id}`
      : "/api/v1/fiscal/ncm";
    const dados = await requisicao(rota, {
      method: metodo,
      body: JSON.stringify(payload),
    });
    return dados?.item;
  },

  async importarNcm(itens, { global = true, tamanhoLote = 300, onProgresso } = {}) {
    if (!Array.isArray(itens) || itens.length === 0) {
      throw new Error("Envie uma lista de NCMs para importação.");
    }

    let totalImportados = 0;
    let totalRejeitados = 0;
    const todosErros = [];

    for (let i = 0; i < itens.length; i += tamanhoLote) {
      const lote = itens.slice(i, i + tamanhoLote);
      const res = await requisicao("/api/v1/fiscal/ncm/importar", {
        method: "POST",
        body: JSON.stringify({ itens: lote, global }),
      });

      totalImportados += Number(res?.importados ?? res?.processados ?? lote.length);
      totalRejeitados += Number(res?.rejeitados ?? 0);
      if (Array.isArray(res?.erros) && res.erros.length) {
        todosErros.push(...res.erros);
      }

      if (typeof onProgresso === "function") {
        const enviados = Math.min(i + lote.length, itens.length);
        onProgresso(Math.round((enviados / itens.length) * 100), enviados, itens.length);
      }
    }

    return {
      importados: totalImportados,
      rejeitados: totalRejeitados,
      erros: todosErros,
    };
  },

  // CFOP
  async listarCfop({ aplicacao = "", busca = "" } = {}) {
    const params = new URLSearchParams();
    if (aplicacao) params.set("aplicacao", aplicacao);
    if (busca) params.set("busca", busca);
    const query = params.toString() ? `?${params.toString()}` : "";
    const dados = await requisicao(`/api/v1/fiscal/cfop${query}`);
    return dados?.items || [];
  },

  async salvarCfop(payload) {
    const metodo = payload?.id ? "PUT" : "POST";
    const rota = payload?.id
      ? `/api/v1/fiscal/cfop/${payload.id}`
      : "/api/v1/fiscal/cfop";
    const dados = await requisicao(rota, {
      method: metodo,
      body: JSON.stringify(payload),
    });
    return dados?.item;
  },

  // Regras de Tributação
  async listarTributacoes({ busca = "" } = {}) {
    const query = busca ? `?busca=${encodeURIComponent(busca)}` : "";
    const dados = await requisicao(`/api/v1/fiscal/tributacoes${query}`);
    return dados?.items || [];
  },

  async salvarTributacao(payload) {
    const metodo = payload?.id ? "PUT" : "POST";
    const rota = payload?.id
      ? `/api/v1/fiscal/tributacoes/${payload.id}`
      : "/api/v1/fiscal/tributacoes";
    const dados = await requisicao(rota, {
      method: metodo,
      body: JSON.stringify(payload),
    });
    return dados?.item;
  },

  // Emitente
  async obterEmitente() {
    const dados = await requisicao("/api/v1/fiscal/emitente");
    return dados?.item || null;
  },

  async salvarEmitente(payload) {
    const dados = await requisicao("/api/v1/fiscal/emitente", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return dados?.item;
  },
};