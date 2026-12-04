// src/modules/financeiro/contas-receber/composables/useContasReceber.js
import { ref } from "vue";
import { useRouter } from "vue-router";
import {
  CONTAS_RECEBER_ROUTES,
  contasReceberService,
} from "../services/contasReceberService.js";

export function useContasReceber() {
  const router = useRouter();

  const titulos = ref([]);
  const resumo = ref({
    total_original: 0,
    total_recebido: 0,
    total_aberto: 0,
  });

  const filtroStatus = ref("TODOS");
  const carregando = ref(false);
  const salvando = ref(false);
  const baixandoId = ref(null);
  const erro = ref("");
  const sucesso = ref("");

  const novoTitulo = ref({
    documento_referencia: "",
    valor_original: "",
    data_vencimento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10),
    total_parcelas: 1,
  });

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(dataIso) {
    if (!dataIso) return "—";
    const parteData = String(dataIso).slice(0, 10);
    const [ano, mes, dia] = parteData.split("-");
    if (!ano || !mes || !dia) return parteData;
    return `${dia}/${mes}/${ano}`;
  }

  function voltarHome() {
    router.push(CONTAS_RECEBER_ROUTES.home);
  }

  async function carregarTitulos() {
    carregando.value = true;
    erro.value = "";
    try {
      const resp = await contasReceberService.listar({
        status: filtroStatus.value,
      });
      titulos.value = resp.items;
      resumo.value = resp.resumo;
    } catch (err) {
      erro.value = err?.message || "Erro ao carregar contas a receber.";
    } finally {
      carregando.value = false;
    }
  }

  async function criarTitulo() {
    erro.value = "";
    sucesso.value = "";

    const valor = Number(novoTitulo.value.valor_original);
    if (!Number.isFinite(valor) || valor <= 0) {
      erro.value = "Informe um valor original maior que zero.";
      return;
    }

    salvando.value = true;
    try {
      await contasReceberService.criar({
        documento_referencia: novoTitulo.value.documento_referencia.trim() || null,
        valor_original: valor,
        data_vencimento: novoTitulo.value.data_vencimento,
        total_parcelas: Math.max(1, Number(novoTitulo.value.total_parcelas || 1)),
      });

      sucesso.value = "Título a receber lançado com sucesso.";
      novoTitulo.value.documento_referencia = "";
      novoTitulo.value.valor_original = "";
      novoTitulo.value.total_parcelas = 1;
      await carregarTitulos();
    } catch (err) {
      erro.value = err?.message || "Erro ao criar título a receber.";
    } finally {
      salvando.value = false;
    }
  }

  async function baixarTitulo(titulo) {
    if (!titulo?.id) return;
    erro.value = "";
    sucesso.value = "";
    baixandoId.value = titulo.id;

    try {
      const saldo = Math.max(
        0,
        Number(titulo.valor_original || 0) - Number(titulo.valor_recebido || 0)
      );
      await contasReceberService.baixar(titulo.id, {
        valor_recebido: saldo,
      });
      sucesso.value = `Parcela ${titulo.numero_parcela || 1}/${titulo.total_parcelas || 1} baixada com sucesso.`;
      await carregarTitulos();
    } catch (err) {
      erro.value = err?.message || "Erro ao baixar título.";
    } finally {
      baixandoId.value = null;
    }
  }

  return {
    titulos,
    resumo,
    filtroStatus,
    carregando,
    salvando,
    baixandoId,
    erro,
    sucesso,
    novoTitulo,
    formatarMoeda,
    formatarData,
    voltarHome,
    carregarTitulos,
    criarTitulo,
    baixarTitulo,
  };
}