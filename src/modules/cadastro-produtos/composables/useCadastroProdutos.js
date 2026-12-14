import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { cadastroProdutosFrontService } from "../services/cadastroProdutosService.js";

function criarFormularioInicial() {
  return {
    id: null,
    tenant_id: 1,
    categoria_id: "",
    unidade_medida_id: "",
    sku: "",
    codigo_barras: "",
    descricao: "",
    tipo_item: "produto",
    ncm: "",
    cfop_padrao: "5102",
    origem_mercadoria: 0,
    preco_custo: 0,
    preco_venda: 0,
    aliquota_icms: 0,
    ativo: true,
    ncm_id: "",
    regra_tributacao_id: "",
    quantidade: 0,
  };
}

export function useCadastroProdutos() {
  const router = useRouter();

  const produtos = ref([]);
  const resumo = ref({
    total_itens: 0,
    quantidade_total: 0,
    valor_total_custo: 0,
    valor_total_venda: 0,
    sem_estoque: 0,
  });

  const carregando = ref(false);
  const salvando = ref(false);
  const erro = ref("");
  const sucesso = ref("");

  const filtros = reactive({
    busca: "",
    tipo_item: "todos",
    apenas_ativos: "",
  });

  const form = reactive(criarFormularioInicial());

  function resetarFormulario() {
    Object.assign(form, criarFormularioInicial());
  }

  function preencherEdicao(item) {
    Object.assign(form, {
      id: item.id ?? null,
      tenant_id: item.tenant_id ?? 1,
      categoria_id: item.categoria_id ?? "",
      unidade_medida_id: item.unidade_medida_id ?? "",
      sku: item.sku ?? "",
      codigo_barras: item.codigo_barras ?? "",
      descricao: item.descricao ?? "",
      tipo_item: item.tipo_item ?? "produto",
      ncm: item.ncm ?? "",
      cfop_padrao: item.cfop_padrao ?? "5102",
      origem_mercadoria: item.origem_mercadoria ?? 0,
      preco_custo: item.preco_custo ?? 0,
      preco_venda: item.preco_venda ?? 0,
      aliquota_icms: item.aliquota_icms ?? 0,
      ativo: item.ativo !== undefined ? Boolean(item.ativo) : true,
      ncm_id: item.ncm_id ?? "",
      regra_tributacao_id: item.regra_tributacao_id ?? "",
      quantidade: item.quantidade ?? 0,
    });
    erro.value = "";
    sucesso.value = "";
  }

  async function carregarProdutos() {
    carregando.value = true;
    erro.value = "";
    try {
      const dados = await cadastroProdutosFrontService.listarProdutos(filtros);
      produtos.value = Array.isArray(dados?.itens) ? dados.itens : [];
      if (dados?.resumo) {
        resumo.value = dados.resumo;
      }
    } catch (err) {
      erro.value = err?.message || "Erro ao buscar produtos.";
    } finally {
      carregando.value = false;
    }
  }

  async function salvarProduto() {
    salvando.value = true;
    erro.value = "";
    sucesso.value = "";
    try {
      const editando = Boolean(form.id);
      await cadastroProdutosFrontService.salvarProduto({ ...form });
      sucesso.value = editando
        ? "Produto atualizado com sucesso!"
        : "Produto cadastrado com sucesso!";
      resetarFormulario();
      await carregarProdutos();
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar produto.";
    } finally {
      salvando.value = false;
    }
  }

  async function excluirProduto(id) {
    erro.value = "";
    sucesso.value = "";
    try {
      await cadastroProdutosFrontService.removerProduto(id);
      sucesso.value = "Produto excluído com sucesso!";
      if (form.id === id) {
        resetarFormulario();
      }
      await carregarProdutos();
    } catch (err) {
      erro.value = err?.message || "Erro ao excluir produto.";
    }
  }

  function imprimirRelatorioEstoque() {
    window.print();
  }

  async function voltarParaHome() {
    if (router) {
      await router.push("/home");
    } else if (typeof window !== "undefined") {
      window.location.assign("/home");
    }
  }

  return {
    produtos,
    resumo,
    carregando,
    salvando,
    erro,
    sucesso,
    filtros,
    form,
    carregarProdutos,
    salvarProduto,
    excluirProduto,
    preencherEdicao,
    resetarFormulario,
    imprimirRelatorioEstoque,
    voltarParaHome,
  };
}