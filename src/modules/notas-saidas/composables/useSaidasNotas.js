// src/modules/comercial/saidas-notas/composables/useSaidasNotas.js
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import {
  SAIDAS_NOTAS_ROUTES,
  saidasNotasService,
} from "../services/saidasNotasService.js";

function extrairNotaPai(row) {
  if (!row || typeof row !== "object") return null;
  if (Array.isArray(row.notas_fiscais_saida)) {
    return row.notas_fiscais_saida[0] || null;
  }
  if (row.notas_fiscais_saida && typeof row.notas_fiscais_saida === "object") {
    return row.notas_fiscais_saida;
  }
  return null;
}

export function useSaidasNotas() {
  const router = useRouter();

  const registrosSaida = ref([]);
  const filtroTexto = ref("");
  const carregando = ref(false);
  const erro = ref("");

  const registrosFiltrados = computed(() => {
    const termo = String(filtroTexto.value || "").trim().toLowerCase();
    if (!termo) return registrosSaida.value;

    return registrosSaida.value.filter((row) => {
      const notaPai = extrairNotaPai(row);
      const numero = String(
        notaPai?.numero_nota ?? row.numero_nota ?? row.nota_fiscal_saida_id ?? ""
      ).toLowerCase();
      const descricao = String(
        row.descricao ?? notaPai?.natureza_operacao ?? ""
      ).toLowerCase();
      const codigo = String(row.codigo_produto ?? "").toLowerCase();
      const cfop = String(row.cfop ?? notaPai?.cfop ?? "").toLowerCase();
      const status = String(notaPai?.status ?? row.status ?? "").toLowerCase();

      return (
        numero.includes(termo) ||
        descricao.includes(termo) ||
        codigo.includes(termo) ||
        cfop.includes(termo) ||
        status.includes(termo)
      );
    });
  });

  const totalGeral = computed(() =>
    registrosFiltrados.value.reduce((acc, row) => {
      const notaPai = extrairNotaPai(row);
      const bruto = row.valor_total_bruto ?? notaPai?.valor_total ?? row.valor_total ?? 0;
      const val = Number(bruto);
      return acc + (Number.isFinite(val) ? val : 0);
    }, 0)
  );

  function formatarMoeda(valor) {
    const num = Number(valor);
    return (Number.isFinite(num) ? num : 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(dataIso) {
    if (!dataIso) return "-";
    const texto = String(dataIso).trim();
    const matchDataPura = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    if (matchDataPura) {
      const [, ano, mes, dia] = matchDataPura;
      return `${dia}/${mes}/${ano}`;
    }

    const dt = new Date(texto);
    if (Number.isNaN(dt.getTime())) return texto;
    return dt.toLocaleDateString("pt-BR");
  }

  function voltarHome() {
    return router.push(SAIDAS_NOTAS_ROUTES.home);
  }

  async function carregarSaidas() {
    carregando.value = true;
    erro.value = "";
    try {
      const itens = await saidasNotasService.listar();
      registrosSaida.value = Array.isArray(itens) ? itens : [];
    } catch (err) {
      erro.value =
        err?.message || "Erro ao carregar registros de saídas de notas.";
      registrosSaida.value = [];
    } finally {
      carregando.value = false;
    }
  }

  return {
    registrosSaida,
    registrosFiltrados,
    filtroTexto,
    totalGeral,
    carregando,
    erro,
    formatarMoeda,
    formatarData,
    voltarHome,
    carregarSaidas,
  };
}