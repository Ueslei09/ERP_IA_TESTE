import { computed, ref } from "vue";
import { crmService } from "../services/crmService.js";

// Centroides aproximados por UF para fallback imediato do mapa de calor
const CENTROIDES_UF = {
  GO: [-16.6869, -49.2648],
  DF: [-15.7942, -47.8822],
  MT: [-15.601, -56.0979],
  MS: [-20.4697, -54.6201],
  SP: [-23.5505, -46.6333],
  MG: [-19.9167, -43.9345],
  RJ: [-22.9068, -43.1729],
  PR: [-25.4284, -49.2733],
  SC: [-27.5954, -48.548],
  RS: [-30.0346, -51.2177],
  BA: [-12.9714, -38.5014],
  PE: [-8.0476, -34.877],
  CE: [-3.7172, -38.5433],
  PA: [-1.4558, -48.5039],
  AM: [-3.119, -60.0217],
};

export function useCrmDashboard() {
  const agora = new Date();
  const competenciaAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;

  const filtros = ref({
    competencia: competenciaAtual,
    funcionario_id: "",
    escopo: "",
  });

  const carregando = ref(false);
  const erro = ref("");
  const escopoAplicado = ref("GLOBAL");

  const resumo = ref({
    faturamento_total: 0,
    qtd_notas: 0,
    ticket_medio: 0,
    meta_mensal_total: 0,
    atingimento_meta_pct: 0,
    comissao_estimada_total: 0,
    inadimplencia_aberta: 0,
    vendas_avulsas_total: 0,
    vendas_avulsas_qtd: 0,
  });

  const rankingVendedores = ref([]);
  const carteiraClientes = ref([]);
  const notasReferencia = ref([]);

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // Agrupa regiões a partir da carteira/notas quando o backend ainda não envia mapa_calor dedicado
  const regioesMapa = computed(() => {
    const mapa = new Map();

    for (const cli of carteiraClientes.value || []) {
      const uf = String(cli?.uf || cli?.destinatario_uf || "GO").toUpperCase();
      const coords =
        Array.isArray(cli?.coords) && cli.coords.length === 2
          ? cli.coords
          : CENTROIDES_UF[uf] || CENTROIDES_UF.GO;

      const chave = `${uf}:${coords[0]}:${coords[1]}`;
      const atual = mapa.get(chave) || {
        uf,
        label: cli?.cidade ? `${cli.cidade} - ${uf}` : uf,
        lat: coords[0],
        lng: coords[1],
        faturamento: 0,
        qtd_compras: 0,
        clientes: 0,
      };

      atual.faturamento = Number(
        (atual.faturamento + Number(cli.total_compras || 0)).toFixed(2)
      );
      atual.qtd_compras += Number(cli.qtd_compras || 0);
      atual.clientes += 1;
      mapa.set(chave, atual);
    }

    return Array.from(mapa.values()).sort((a, b) => b.faturamento - a.faturamento);
  });

  async function carregarDashboard() {
    carregando.value = true;
    erro.value = "";
    try {
      const dados = await crmService.obterDashboard(filtros.value);
      escopoAplicado.value = dados?.escopo_aplicado || "GLOBAL";
      resumo.value = {
        ...resumo.value,
        ...(dados?.resumo || {}),
      };
      rankingVendedores.value = Array.isArray(dados?.ranking_vendedores)
        ? dados.ranking_vendedores
        : [];
      carteiraClientes.value = Array.isArray(dados?.carteira_clientes)
        ? dados.carteira_clientes
        : [];
      notasReferencia.value = Array.isArray(dados?.notas_recentes)
        ? dados.notas_recentes
        : [];
    } catch (err) {
      erro.value = err?.message || "Erro ao carregar dashboard do CRM.";
    } finally {
      carregando.value = false;
    }
  }

  return {
    filtros,
    carregando,
    erro,
    escopoAplicado,
    resumo,
    rankingVendedores,
    carteiraClientes,
    notasReferencia,
    regioesMapa,
    formatarMoeda,
    carregarDashboard,
  };
}