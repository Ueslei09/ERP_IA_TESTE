// src/shared/CadastroFiscais/composables/useCadastroFiscais.js
import { onMounted, reactive, ref, watch } from "vue";
import {
  cadastrosFiscaisService,
  parsearListaNcmTexto,
} from "../services/cadastroFiscaisService.js";

function criarFormNcmInicial() {
  return {
    id: null,
    codigo: "",
    descricao: "",
    unidade_tributavel: "UN",
    aliquota_ipi_padrao: 0,
  };
}

function criarFormCfopInicial() {
  return {
    id: null,
    codigo: "",
    descricao: "",
    aplicacao: "SAIDA",
    tipo_operacao: "INTERNA",
    gera_financeiro: true,
    movimenta_estoque: true,
  };
}

function criarFormTribInicial() {
  return {
    id: null,
    codigo: "",
    nome: "",
    cfop_padrao: "5102",
    csosn: "102",
    cst_icms: "",
    aliquota_icms: 0,
    aliquota_pis: 0,
    aliquota_cofins: 0,
    calcula_difal: false,
  };
}

function criarFormEmitenteInicial() {
  return {
    cnpj: "",
    razao_social: "",
    nome_fantasia: "",
    inscricao_estadual: "",
    uf: "GO",
    municipio: "",
    codigo_ibge_municipio: "",
    crt: 1,
    serie_nfe: "1",
    ambiente: "HOMOLOGACAO",
    modo_emissor: "SIMULACAO_HOMOLOGACAO",
  };
}

export function useCadastrosFiscais({ autoCarregar = true } = {}) {
  const abaAtiva = ref("ncm");
  const busca = ref("");
  const textoImportacaoNcm = ref("");
  const importarNcmGlobal = ref(true);
  const progressoImportacao = ref(0);

  const carregando = ref(false);
  const salvando = ref(false);
  const erro = ref("");
  const mensagemSucesso = ref("");

  const ncms = ref([]);
  const cfops = ref([]);
  const tributacoes = ref([]);
  const emitente = ref(null);

  const formNcm = reactive(criarFormNcmInicial());
  const formCfop = reactive(criarFormCfopInicial());
  const formTrib = reactive(criarFormTribInicial());
  const formEmitente = reactive(criarFormEmitenteInicial());

  function limparAvisos() {
    erro.value = "";
    mensagemSucesso.value = "";
  }

  function resetFormNcm() {
    Object.assign(formNcm, criarFormNcmInicial());
  }

  function editarNcm(item) {
    Object.assign(formNcm, {
      id: item.id,
      codigo: item.codigo,
      descricao: item.descricao,
      unidade_tributavel: item.unidade_tributavel || "UN",
      aliquota_ipi_padrao: Number(item.aliquota_ipi_padrao || 0),
    });
  }

  function resetFormCfop() {
    Object.assign(formCfop, criarFormCfopInicial());
  }

  function editarCfop(item) {
    Object.assign(formCfop, {
      id: item.id,
      codigo: item.codigo,
      descricao: item.descricao,
      aplicacao: item.aplicacao || "SAIDA",
      tipo_operacao: item.tipo_operacao || "INTERNA",
      gera_financeiro: Boolean(item.gera_financeiro),
      movimenta_estoque: Boolean(item.movimenta_estoque),
    });
  }

  function resetFormTrib() {
    Object.assign(formTrib, criarFormTribInicial());
  }

  function editarTrib(item) {
    Object.assign(formTrib, {
      id: item.id,
      codigo: item.codigo,
      nome: item.nome,
      cfop_padrao: item.cfop_padrao || "5102",
      csosn: item.csosn || "",
      cst_icms: item.cst_icms || "",
      aliquota_icms: Number(item.aliquota_icms || 0),
      aliquota_pis: Number(item.aliquota_pis || 0),
      aliquota_cofins: Number(item.aliquota_cofins || 0),
      calcula_difal: Boolean(item.calcula_difal),
    });
  }

  watch(
    emitente,
    (val) => {
      if (!val) return;
      Object.assign(formEmitente, {
        cnpj: val.cnpj || "",
        razao_social: val.razao_social || "",
        nome_fantasia: val.nome_fantasia || "",
        inscricao_estadual: val.inscricao_estadual || "",
        uf: val.uf || "GO",
        municipio: val.municipio || "",
        codigo_ibge_municipio: val.codigo_ibge_municipio || "",
        crt: Number(val.crt || 1),
        serie_nfe: val.serie_nfe || "1",
        ambiente: val.ambiente || "HOMOLOGACAO",
        modo_emissor: val.modo_emissor || "SIMULACAO_HOMOLOGACAO",
      });
    },
    { immediate: true }
  );

  async function carregarTudo(termoBusca = busca.value) {
    carregando.value = true;
    limparAvisos();
    try {
      const [listaNcm, listaCfop, listaTrib, dadosEmitente] = await Promise.all([
        cadastrosFiscaisService.listarNcm({ busca: termoBusca }),
        cadastrosFiscaisService.listarCfop({ busca: termoBusca }),
        cadastrosFiscaisService.listarTributacoes({ busca: termoBusca }).catch(() => []),
        cadastrosFiscaisService.obterEmitente().catch(() => null),
      ]);
      ncms.value = listaNcm;
      cfops.value = listaCfop;
      tributacoes.value = listaTrib;
      emitente.value = dadosEmitente;
    } catch (err) {
      erro.value = err?.message || "Erro ao carregar dados fiscais.";
    } finally {
      carregando.value = false;
    }
  }

  async function salvarNcm() {
    salvando.value = true;
    limparAvisos();
    try {
      await cadastrosFiscaisService.salvarNcm({ ...formNcm });
      mensagemSucesso.value = "NCM salvo com sucesso.";
      resetFormNcm();
      ncms.value = await cadastrosFiscaisService.listarNcm({ busca: busca.value });
      return true;
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar NCM.";
      return false;
    } finally {
      salvando.value = false;
    }
  }

  async function carregarArquivoNcm(file) {
    limparAvisos();
    if (!file) return;
    try {
      textoImportacaoNcm.value = await file.text();
    } catch {
      erro.value = "Não foi possível ler o arquivo selecionado.";
    }
  }

  async function importarNcm() {
    if (salvando.value) return null;
    salvando.value = true;
    progressoImportacao.value = 0;
    limparAvisos();

    try {
      const itens = parsearListaNcmTexto(textoImportacaoNcm.value);
      if (!itens.length) {
        erro.value =
          "Nenhum NCM válido encontrado para importar. Verifique o código (8 dígitos) e a descrição.";
        return null;
      }

      const res = await cadastrosFiscaisService.importarNcm(itens, {
        global: importarNcmGlobal.value,
        tamanhoLote: 300,
        onProgresso: (pct) => {
          progressoImportacao.value = pct;
        },
      });

      const importados = Number(res?.importados ?? itens.length);
      const rejeitados = Number(res?.rejeitados ?? 0);

      mensagemSucesso.value = `Importação concluída: ${importados} NCM(s) processado(s)${
        rejeitados ? `, ${rejeitados} inválido(s)` : ""
      }.`;

      textoImportacaoNcm.value = "";
      ncms.value = await cadastrosFiscaisService.listarNcm({ busca: busca.value });
      return res;
    } catch (err) {
      erro.value = err?.message || "Erro ao importar tabela NCM.";
      return null;
    } finally {
      salvando.value = false;
    }
  }

  async function salvarCfop() {
    salvando.value = true;
    limparAvisos();
    try {
      await cadastrosFiscaisService.salvarCfop({ ...formCfop });
      mensagemSucesso.value = "CFOP salvo com sucesso.";
      resetFormCfop();
      cfops.value = await cadastrosFiscaisService.listarCfop({ busca: busca.value });
      return true;
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar CFOP.";
      return false;
    } finally {
      salvando.value = false;
    }
  }

  async function salvarTributacao() {
    salvando.value = true;
    limparAvisos();
    try {
      await cadastrosFiscaisService.salvarTributacao({ ...formTrib });
      mensagemSucesso.value = "Regra de tributação salva com sucesso.";
      resetFormTrib();
      tributacoes.value = await cadastrosFiscaisService.listarTributacoes({
        busca: busca.value,
      });
      return true;
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar regra de tributação.";
      return false;
    } finally {
      salvando.value = false;
    }
  }

  async function salvarEmitente() {
    salvando.value = true;
    limparAvisos();
    try {
      emitente.value = await cadastrosFiscaisService.salvarEmitente({
        ...formEmitente,
      });
      mensagemSucesso.value = "Configuração do emitente salva com sucesso.";
      return true;
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar emitente.";
      return false;
    } finally {
      salvando.value = false;
    }
  }

  if (autoCarregar) {
    onMounted(() => {
      carregarTudo();
    });
  }

  return {
    abaAtiva,
    busca,
    textoImportacaoNcm,
    importarNcmGlobal,
    progressoImportacao,
    carregando,
    salvando,
    erro,
    mensagemSucesso,
    ncms,
    cfops,
    tributacoes,
    emitente,
    formNcm,
    formCfop,
    formTrib,
    formEmitente,
    limparAvisos,
    carregarTudo,
    resetFormNcm,
    editarNcm,
    salvarNcm,
    carregarArquivoNcm,
    importarNcm,
    resetFormCfop,
    editarCfop,
    salvarCfop,
    resetFormTrib,
    editarTrib,
    salvarTributacao,
    salvarEmitente,
  };
}