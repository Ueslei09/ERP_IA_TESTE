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

export function obterNomeClienteNota(row) {
  if (!row || typeof row !== "object") return "Sem cliente";
  if (row.cliente_nome) return row.cliente_nome;

  const notaPai = extrairNotaPai(row);
  const clienteDaNota = Array.isArray(notaPai?.clientes)
    ? notaPai.clientes[0]
    : notaPai?.clientes;
  const clienteDireto = Array.isArray(row.clientes)
    ? row.clientes[0]
    : row.clientes;
  const clienteObj = clienteDaNota || clienteDireto;

  if (clienteObj?.nome_completo) return clienteObj.nome_completo;

  const clienteId = notaPai?.cliente_id ?? row.cliente_id ?? null;
  return clienteId ? `Cliente #${clienteId}` : "Sem cliente";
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
      const clienteNome = obterNomeClienteNota(row).toLowerCase();
      const clienteId = String(
        notaPai?.cliente_id ?? row.cliente_id ?? ""
      ).toLowerCase();
      const cpfCnpj = String(row.cliente_cpf_cnpj ?? "").toLowerCase();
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
        clienteNome.includes(termo) ||
        clienteId.includes(termo) ||
        cpfCnpj.includes(termo) ||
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
    obterNomeCliente: obterNomeClienteNota,
    formatarMoeda,
    formatarData,
    voltarHome,
    carregarSaidas,
  };
}