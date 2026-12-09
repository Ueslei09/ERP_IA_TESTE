import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { relatorioContasReceberService } from "../services/relatorioContasReceberService.js";

function parseData(valor) {
  if (!valor) return null;
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatarCompetencia(valor) {
  const d = parseData(valor);
  if (!d) return "Sem data";
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  return `${mes}/${d.getFullYear()}`;
}

export function useRelatorioContasReceber() {
  const router = useRouter();

  const registros = ref([]);
  const resumoApi = ref({
    total_original: 0,
    total_recebido: 0,
    total_aberto: 0,
  });
  const carregando = ref(false);
  const erro = ref("");

  const filtros = ref({
    status: "todos",
    busca: "",
    dataInicio: "",
    dataFim: "",
  });

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(valor) {
    const d = parseData(valor);
    if (!d) return "-";
    return d.toLocaleDateString("pt-BR");
  }

  function voltarHome() {
    router.push("/home");
  }

  function limparFiltros() {
    filtros.value = {
      status: "todos",
      busca: "",
      dataInicio: "",
      dataFim: "",
    };
  }

  async function carregarRelatorio() {
    carregando.value = true;
    erro.value = "";
    try {
      const { items, resumo } =
        await relatorioContasReceberService.listarDadosRelatorio({
          status: "todos",
        });
      registros.value = items;
      resumoApi.value = resumo;
    } catch (err) {
      erro.value =
        err?.message || "Não foi possível carregar o relatório de Contas a Receber.";
    } finally {
      carregando.value = false;
    }
  }

  const registrosFiltrados = computed(() => {
    const termo = String(filtros.value.busca || "")
      .trim()
      .toLowerCase();
    const ini = filtros.value.dataInicio
      ? new Date(`${filtros.value.dataInicio}T00:00:00`)
      : null;
    const fim = filtros.value.dataFim
      ? new Date(`${filtros.value.dataFim}T23:59:59`)
      : null;

    return registros.value.filter((item) => {
      const st = String(item.status || "aberto").trim().toLowerCase();
      if (filtros.value.status !== "todos" && st !== filtros.value.status) {
        return false;
      }

      const dtRef = parseData(item.data_vencimento || item.data_emissao);
      if (ini && dtRef && dtRef < ini) return false;
      if (fim && dtRef && dtRef > fim) return false;

      if (termo) {
        const texto = [
          item.id,
          item.documento_referencia,
          item.cliente_id,
          item.status,
        ]
          .filter((v) => v !== null && v !== undefined)
          .join(" ")
          .toLowerCase();
        if (!texto.includes(termo)) return false;
      }

      return true;
    });
  });

  const kpis = computed(() => {
    const lista = registrosFiltrados.value;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    let totalOriginal = 0;
    let totalRecebido = 0;
    let totalAberto = 0;
    let totalVencido = 0;
    let qtdRecebidos = 0;
    let qtdAbertos = 0;

    for (const r of lista) {
      const orig = Number(r.valor_original || 0);
      const rec = Number(r.valor_recebido || 0);
      const st = String(r.status || "aberto").trim().toLowerCase();
      const pago = ["recebido", "pago", "liquidado"].includes(st);
      const saldo = pago ? 0 : Math.max(0, orig - rec);
      const venc = parseData(r.data_vencimento);

      totalOriginal += orig;
      totalRecebido += rec;

      if (pago) {
        qtdRecebidos += 1;
      } else {
        qtdAbertos += 1;
        totalAberto += saldo;
        if (venc && venc < hoje) {
          totalVencido += saldo;
        }
      }
    }

    const ticketMedio = lista.length ? totalOriginal / lista.length : 0;
    const percentualRecebido =
      totalOriginal > 0 ? Math.min(100, (totalRecebido / totalOriginal) * 100) : 0;

    return {
      quantidade: lista.length,
      qtdAbertos,
      qtdRecebidos,
      totalOriginal: Number(totalOriginal.toFixed(2)),
      totalRecebido: Number(totalRecebido.toFixed(2)),
      totalAberto: Number(totalAberto.toFixed(2)),
      totalVencido: Number(totalVencido.toFixed(2)),
      ticketMedio: Number(ticketMedio.toFixed(2)),
      percentualRecebido: Number(percentualRecebido.toFixed(1)),
    };
  });

  const dadosGraficoCompetencia = computed(() => {
    const mapa = new Map();

    for (const r of registrosFiltrados.value) {
      const chave = formatarCompetencia(r.data_vencimento || r.data_emissao);
      const atual = mapa.get(chave) || { original: 0, recebido: 0, aberto: 0 };
      const orig = Number(r.valor_original || 0);
      const rec = Number(r.valor_recebido || 0);
      const st = String(r.status || "aberto").trim().toLowerCase();
      const pago = ["recebido", "pago", "liquidado"].includes(st);

      atual.original += orig;
      atual.recebido += rec;
      atual.aberto += pago ? 0 : Math.max(0, orig - rec);
      mapa.set(chave, atual);
    }

    const labels = Array.from(mapa.keys());
    return {
      labels,
      datasets: [
        {
          label: "Total Original (R$)",
          backgroundColor: "#0d6efd",
          borderRadius: 6,
          data: labels.map((k) => Number(mapa.get(k).original.toFixed(2))),
        },
        {
          label: "Saldo em Aberto (R$)",
          backgroundColor: "#dc3545",
          borderRadius: 6,
          data: labels.map((k) => Number(mapa.get(k).aberto.toFixed(2))),
        },
        {
          label: "Total Recebido (R$)",
          backgroundColor: "#198754",
          borderRadius: 6,
          data: labels.map((k) => Number(mapa.get(k).recebido.toFixed(2))),
        },
      ],
    };
  });

  const dadosGraficoSituacao = computed(() => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    let abertoNoPrazo = 0;
    let vencido = 0;
    let recebido = 0;

    for (const r of registrosFiltrados.value) {
      const orig = Number(r.valor_original || 0);
      const rec = Number(r.valor_recebido || 0);
      const st = String(r.status || "aberto").trim().toLowerCase();
      const pago = ["recebido", "pago", "liquidado"].includes(st);
      const saldo = pago ? 0 : Math.max(0, orig - rec);
      const venc = parseData(r.data_vencimento);

      if (pago) {
        recebido += rec > 0 ? rec : orig;
      } else if (venc && venc < hoje) {
        vencido += saldo;
      } else {
        abertoNoPrazo += saldo;
      }
    }

    return {
      labels: ["Em Aberto (No Prazo)", "Vencido", "Recebido"],
      datasets: [
        {
          backgroundColor: ["#ffc107", "#dc3545", "#198754"],
          data: [
            Number(abertoNoPrazo.toFixed(2)),
            Number(vencido.toFixed(2)),
            Number(recebido.toFixed(2)),
          ],
        },
      ],
    };
  });

  return {
    registros,
    registrosFiltrados,
    resumoApi,
    filtros,
    kpis,
    dadosGraficoCompetencia,
    dadosGraficoSituacao,
    carregando,
    erro,
    formatarMoeda,
    formatarData,
    voltarHome,
    limparFiltros,
    carregarRelatorio,
  };
}