// src/shared/ProdutosFiscais/composables/useProdutosFiscais.js
import { onMounted, reactive, ref } from "vue";
import { produtosFiscaisService } from "../services/produtosFiscaisService.js";
import { cadastrosFiscaisService } from "@/shared/CadastroFiscais/services/cadastroFiscaisService.js";

function criarFormProdutoInicial() {
  return {
    id: null,
    sku: "",
    codigo_barras: "",
    descricao: "",
    tipo_item: "PRODUTO",
    ncm_id: null,
    ncm: "",
    regra_tributacao_id: null,
    cfop_padrao: "5102",
    origem_mercadoria: 0,
    preco_custo: 0,
    preco_venda: 0,
    quantidade: 0,
    aliquota_icms: 0,
    ativo: true,
  };
}

export function montarItemNotaDeProduto(produto, quantidade = 1) {
  const qtd = Number(quantidade) > 0 ? Number(quantidade) : 1;
  const vUnit = Number(produto?.preco_venda || 0);
  const vTotal = Number((qtd * vUnit).toFixed(2));
  return {
    produto_id: produto?.id || null,
    sku: produto?.sku || "",
    descricao: produto?.descricao || "",
    ncm: produto?.ncm || "",
    ncm_id: produto?.ncm_id || null,
    cfop: produto?.cfop_padrao || "5102",
    regra_tributacao_id: produto?.regra_tributacao_id || null,
    origem_mercadoria: Number(produto?.origem_mercadoria ?? 0),
    aliquota_icms: Number(produto?.aliquota_icms ?? 0),
    quantidade: qtd,
    valor_unitario: vUnit,
    valor_total: vTotal,
  };
}

export function useProdutosFiscais({ autoCarregar = true } = {}) {
  const busca = ref("");
  const carregando = ref(false);
  const salvando = ref(false);
  const erro = ref("");
  const mensagemSucesso = ref("");

  const produtos = ref([]);
  const ncmsDisponiveis = ref([]);
  const regrasDisponiveis = ref([]);

  const formProduto = reactive(criarFormProdutoInicial());

  function limparAvisos() {
    erro.value = "";
    mensagemSucesso.value = "";
  }

  function resetFormProduto() {
    Object.assign(formProduto, criarFormProdutoInicial());
  }

  function aplicarNcmSelecionado(ncmId) {
    const encontrado = ncmsDisponiveis.value.find(
      (n) => String(n.id) === String(ncmId)
    );
    if (encontrado) {
      formProduto.ncm_id = encontrado.id;
      formProduto.ncm = encontrado.codigo;
    }
  }

  function aplicarRegraSelecionada(regraId) {
    const regra = regrasDisponiveis.value.find(
      (r) => String(r.id) === String(regraId)
    );
    if (regra) {
      formProduto.regra_tributacao_id = regra.id;
      if (regra.cfop_padrao) formProduto.cfop_padrao = regra.cfop_padrao;
      if (regra.aliquota_icms !== undefined && regra.aliquota_icms !== null) {
        formProduto.aliquota_icms = Number(regra.aliquota_icms);
      }
    }
  }

  function editarProduto(item) {
    Object.assign(formProduto, {
      id: item.id,
      sku: item.sku || "",
      codigo_barras: item.codigo_barras || "",
      descricao: item.descricao || "",
      tipo_item: item.tipo_item || "PRODUTO",
      ncm_id: item.ncm_id || null,
      ncm: item.ncm || "",
      regra_tributacao_id: item.regra_tributacao_id || null,
      cfop_padrao: item.cfop_padrao || "5102",
      origem_mercadoria: Number(item.origem_mercadoria ?? 0),
      preco_custo: Number(item.preco_custo ?? 0),
      preco_venda: Number(item.preco_venda ?? 0),
      quantidade: Number(item.quantidade ?? item.estoque ?? 0),
      aliquota_icms: Number(item.aliquota_icms ?? 0),
      ativo: item.ativo !== undefined ? Boolean(item.ativo) : true,
    });
  }

  async function carregarDados(termoBusca = busca.value) {
    carregando.value = true;
    limparAvisos();
    try {
      const listarRegrasFn =
        typeof cadastrosFiscaisService.listarTributacoes === "function"
          ? () => cadastrosFiscaisService.listarTributacoes()
          : typeof cadastrosFiscaisService.listarRegrasTributacao === "function"
          ? () => cadastrosFiscaisService.listarRegrasTributacao()
          : async () => [];

      const [listaProdutos, listaNcm, listaRegras] = await Promise.all([
        produtosFiscaisService.listarProdutos({ busca: termoBusca }),
        typeof cadastrosFiscaisService.listarNcm === "function"
          ? cadastrosFiscaisService.listarNcm().catch(() => [])
          : Promise.resolve([]),
        listarRegrasFn().catch(() => []),
      ]);
      produtos.value = listaProdutos;
      ncmsDisponiveis.value = listaNcm;
      regrasDisponiveis.value = listaRegras;
    } catch (err) {
      erro.value = err?.message || "Erro ao carregar produtos e cadastros fiscais.";
    } finally {
      carregando.value = false;
    }
  }

  async function salvarProduto() {
    if (salvando.value) return false;
    salvando.value = true;
    limparAvisos();
    try {
      await produtosFiscaisService.salvarProduto({
        ...formProduto,
        quantidade: Number(formProduto.quantidade ?? 0),
      });
      mensagemSucesso.value = "Produto salvo com vínculo fiscal e quantidade.";
      resetFormProduto();
      produtos.value = await produtosFiscaisService.listarProdutos({
        busca: busca.value,
      });
      return true;
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar produto.";
      return false;
    } finally {
      salvando.value = false;
    }
  }

  if (autoCarregar) {
    onMounted(() => {
      carregarDados();
    });
  }

  return {
    busca,
    carregando,
    salvando,
    erro,
    mensagemSucesso,
    produtos,
    ncmsDisponiveis,
    regrasDisponiveis,
    formProduto,
    limparAvisos,
    carregarDados,
    resetFormProduto,
    aplicarNcmSelecionado,
    aplicarRegraSelecionada,
    editarProduto,
    salvarProduto,
  };
}