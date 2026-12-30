import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import {
  EMISSOR_NFE_ROUTES,
  emissorNfeService,
} from "@/modules/emissor-fiscal/services/emissorNfeService.js";
import { produtosFiscaisService } from "@/modules/produtos-fiscais/services/produtosFiscaisService.js";

const PERFIS_COMERCIAIS = new Set([
  "vendedor",
  "vendedor_interno",
  "vendedor_externo",
  "supervisor",
  "gerente",
]);

export function useEmissorNfe() {
  const router = useRouter();

  const produtos = ref([]);
  const notas = ref([]);
  const notaSelecionada = ref(null);
  const itensNota = ref([]);

  const clientesEncontrados = ref([]);
  const buscandoClientes = ref(false);
  const clienteSelecionado = ref(null);
  const formasPagamento = ref([]);
  const vendedores = ref([]);
  let timerBuscaCliente = null;

  const form = ref({
    cliente_id: null,
    funcionario_id: null,
    natureza_operacao: "VENDA DE MERCADORIA",
    destinatario_nome: "",
    destinatario_doc: "",
    destinatario_uf: "GO",
    forma_pagamento_id: "",
  });

  const produtoIdSelecionado = ref("");
  const quantidade = ref(1);

  const carregando = ref(false);
  const emitindo = ref(false);
  const erro = ref("");
  const sucesso = ref("");

  const vendedoresAtivos = computed(() =>
    (vendedores.value || []).filter((f) => {
      if (f?.ativo === false) return false;
      const tipo = String(f?.tipo_funcionario || "").toLowerCase();
      return PERFIS_COMERCIAIS.has(tipo) || tipo === "neutro";
    })
  );

  const vendedorSelecionado = computed(
    () =>
      (vendedores.value || []).find(
        (f) => String(f.id) === String(form.value.funcionario_id || "")
      ) || null
  );

  const alertaComissaoVendedor = computed(() => {
    const v = vendedorSelecionado.value;
    if (!v) return "";
    const tipo = String(v.tipo_funcionario || "").toLowerCase();
    if (tipo === "neutro") {
      return "Funcionário com perfil NEUTRO: a venda será vinculada para histórico, mas sem comissão.";
    }
    if (!v.comissao_ativa || Number(v.comissao_percentual || 0) <= 0) {
      return "Vendedor sem comissão ativa no cadastro; a venda entrará no CRM sem comissão.";
    }
    return "";
  });

  const totais = computed(() => {
    const valorProdutos = itensNota.value.reduce(
      (acc, i) => acc + Number(i.valor_total || 0),
      0
    );
    const valorIcms = itensNota.value.reduce(
      (acc, i) => acc + Number(i.valor_icms || 0),
      0
    );
    return {
      valorProdutos: Number(valorProdutos.toFixed(2)),
      valorIcms: Number(valorIcms.toFixed(2)),
      valorTotal: Number(valorProdutos.toFixed(2)),
    };
  });

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function voltarHome() {
    router.push(EMISSOR_NFE_ROUTES.home);
  }

  function irParaEmissorNfe() {
    router.push(EMISSOR_NFE_ROUTES.emissorNfe);
  }

  async function buscarProdutosUnificados() {
    if (typeof emissorNfeService.listarProdutos === "function") {
      const listaEmissor = await emissorNfeService.listarProdutos();
      if (Array.isArray(listaEmissor) && listaEmissor.length > 0) {
        return listaEmissor;
      }
    }
    const listaFiscais = await produtosFiscaisService.listarProdutos();
    return Array.isArray(listaFiscais) ? listaFiscais : [];
  }

  async function executarBuscaClientes(termo = "") {
    buscandoClientes.value = true;
    try {
      const lista = await emissorNfeService.buscarClientes(termo);
      clientesEncontrados.value = Array.isArray(lista) ? lista : [];
    } catch {
      clientesEncontrados.value = [];
    } finally {
      buscandoClientes.value = false;
    }
  }

  function buscarClientes(termo = "") {
    if (
      clienteSelecionado.value &&
      String(termo || "").trim() !==
        String(clienteSelecionado.value.nome_completo || "").trim()
    ) {
      clienteSelecionado.value = null;
      form.value.cliente_id = null;
    }

    clearTimeout(timerBuscaCliente);
    timerBuscaCliente = setTimeout(() => {
      executarBuscaClientes(termo);
    }, 200);
  }

  function selecionarCliente(cliente) {
    if (!cliente) return;
    clienteSelecionado.value = cliente;
    form.value.cliente_id = cliente.id;
    form.value.destinatario_nome = cliente.nome_completo || "";
    form.value.destinatario_doc = cliente.cpf_cnpj || "";
    if (cliente.uf) {
      form.value.destinatario_uf = String(cliente.uf).toUpperCase().slice(0, 2);
    }

    const responsavelCarteira =
      cliente.vendedor_responsavel_id ?? cliente.funcionario_id ?? null;
    if (responsavelCarteira && !form.value.funcionario_id) {
      form.value.funcionario_id = responsavelCarteira;
    }

    clientesEncontrados.value = [];
  }

  async function carregarDados() {
    carregando.value = true;
    erro.value = "";
    try {
      const [listaProdutos, listaNotas, listaFormasPagamento, listaVendedores] =
        await Promise.all([
          buscarProdutosUnificados(),
          emissorNfeService.listarNotas(),
          typeof emissorNfeService.listarFormasPagamento === "function"
            ? emissorNfeService.listarFormasPagamento().catch(() => [])
            : Promise.resolve([]),
          typeof emissorNfeService.listarVendedores === "function"
            ? emissorNfeService.listarVendedores().catch(() => [])
            : Promise.resolve([]),
        ]);
      produtos.value = listaProdutos;
      notas.value = listaNotas;
      formasPagamento.value = Array.isArray(listaFormasPagamento)
        ? listaFormasPagamento
        : [];
      vendedores.value = Array.isArray(listaVendedores) ? listaVendedores : [];

      if (listaNotas.length > 0 && !notaSelecionada.value) {
        notaSelecionada.value = listaNotas[0];
      }
      if (listaProdutos.length > 0 && !produtoIdSelecionado.value) {
        produtoIdSelecionado.value = String(listaProdutos[0].id);
      }
    } catch (err) {
      erro.value = err?.message || "Erro ao carregar dados do emissor.";
    } finally {
      carregando.value = false;
    }
  }

  function adicionarProduto() {
    erro.value = "";
    const prod = produtos.value.find(
      (p) => String(p.id) === String(produtoIdSelecionado.value)
    );
    if (!prod) {
      erro.value = "Selecione um produto cadastrado para adicionar.";
      return;
    }

    const qtd = Number(quantidade.value);
    if (!Number.isFinite(qtd) || qtd <= 0) {
      erro.value = "Informe uma quantidade maior que zero.";
      return;
    }

    const valorUnit = Number(prod.preco_venda || 0);
    const aliqIcms = Number(prod.aliquota_icms || 0);
    const subtotal = Number((qtd * valorUnit).toFixed(2));
    const icms = Number(((subtotal * aliqIcms) / 100).toFixed(2));

    itensNota.value.push({
      uid: `${prod.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      produto_id: prod.id,
      codigo: prod.sku || "PRD",
      descricao: prod.descricao,
      ncm: prod.ncm || "",
      cfop: prod.cfop_padrao || "5102",
      quantidade: qtd,
      valor_unitario: valorUnit,
      aliquota_icms: aliqIcms,
      valor_total: subtotal,
      valor_icms: icms,
    });

    quantidade.value = 1;
  }

  function removerItem(uid) {
    itensNota.value = itensNota.value.filter((item) => item.uid !== uid);
  }

  function selecionarNota(nota) {
    notaSelecionada.value = nota;
  }

  async function emitirNota() {
    erro.value = "";
    sucesso.value = "";

    if (!form.value.destinatario_nome.trim()) {
      erro.value = "Informe ou selecione o destinatário.";
      return;
    }
    if (!itensNota.value.length) {
      erro.value = "Adicione pelo menos um produto na nota antes de emitir.";
      return;
    }

    emitindo.value = true;
    try {
      const funcionarioId = form.value.funcionario_id
        ? Number(form.value.funcionario_id)
        : null;

      const notaCriada = await emissorNfeService.emitirNfe({
        cliente_id: form.value.cliente_id,
        funcionario_id: funcionarioId,
        vendedor_id: funcionarioId,
        natureza_operacao: form.value.natureza_operacao,
        destinatario_nome: form.value.destinatario_nome.trim(),
        destinatario_doc: form.value.destinatario_doc.trim() || null,
        destinatario_uf:
          (form.value.destinatario_uf || "GO").trim().toUpperCase().slice(0, 2) ||
          "GO",
        forma_pagamento_id: form.value.forma_pagamento_id || null,
        itens: itensNota.value,
      });

      sucesso.value = `NF-e #${notaCriada.numero_nfe} emitida (${notaCriada.status}) — Chave: ${notaCriada.chave_acesso}`;
      notaSelecionada.value = notaCriada;
      notas.value = [notaCriada, ...notas.value];
      itensNota.value = [];
      form.value.cliente_id = null;
      form.value.funcionario_id = null;
      form.value.destinatario_nome = "";
      form.value.destinatario_doc = "";
      form.value.forma_pagamento_id = "";
      clienteSelecionado.value = null;
      clientesEncontrados.value = [];

      produtos.value = await buscarProdutosUnificados();
    } catch (err) {
      erro.value = err?.message || "Erro ao emitir NF-e.";
    } finally {
      emitindo.value = false;
    }
  }

  return {
    produtos,
    notas,
    notaSelecionada,
    itensNota,
    form,
    clientesEncontrados,
    buscandoClientes,
    clienteSelecionado,
    formasPagamento,
    vendedores,
    vendedoresAtivos,
    vendedorSelecionado,
    alertaComissaoVendedor,
    produtoIdSelecionado,
    quantidade,
    carregando,
    emitindo,
    erro,
    sucesso,
    totais,
    formatarMoeda,
    voltarHome,
    irParaEmissorNfe,
    buscarClientes,
    selecionarCliente,
    carregarDados,
    adicionarProduto,
    removerItem,
    selecionarNota,
    emitirNota,
  };
}