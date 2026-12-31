<!-- src/modules/views/HomeErpView.vue -->
<template>
  <NavbarErp />

  <Transition name="erp-painel-fade" mode="out-in">
    <AgenteIaView v-if="isAgenteIaRoute" key="agente-ia" />
    <RagDocumentosPanel
      v-else-if="isRagDocumentosRoute"
      key="rag-documentos"
    />
    <NotificacoesRoboPanel
      v-else-if="isNotificacoesRoboRoute"
      key="notificacoes-robo"
    />
    <NotificacoesCobrancaPanel v-else-if="isNotificacoesCobranca" key="notificacoes-cobranca" />
    <EmissorNfePanel v-else-if="isEmissorNfeRoute" key="emissor-nfe" />
    <SaidasNotasPanel v-else-if="isSaidasNotasRoute" key="saidas-notas" />
    <CrmDashboardPanel v-else-if="isCrmRoute" key="crm-dashboard" />
    <ContasReceberPanel v-else-if="isContasReceberRoute" key="contas-receber" />
    <PlanoContasCentrosCustoPanel
      v-else-if="isPlanoContasCentrosCustoRoute"
      key="plano-contas-centros-custo"
    />
    <CadastrosFiscaisPanel v-else-if="isFiscalCadastrosRoute" key="cadastros-fiscais" />
    <ProdutosFiscaisPanel v-else-if="isProdutosFiscaisRoute" key="produtos-fiscais" />
    <CadastroProdutosSection
      v-else-if="isCadastroProdutosRoute"
      key="cadastro-produtos"
    />
    <RelatorioClientes v-else-if="isRelatorioClientesRoute" key="relatorio-clientes" />
    <CadastroFuncionario v-else-if="isFuncionarioRoute" key="funcionarios" />
    <CadastroUsuario v-else-if="isUsuarioRoute" key="usuarios" />
    <CadastroDepartamento v-else-if="isDepartamentoRoute" key="departamentos" />
    <Tipodeoperacao v-else-if="isTipoOperacaoRoute" key="tipos-operacao" />
    <CadastroPerfilCliente v-else-if="isPerfilClienteRoute" key="perfis-cliente" />
    <NeighborhoodRegistrationPanel v-else-if="isNeighborhoodRoute" key="bairros" />
    <CityRegistrationPanel v-else-if="isCityRoute" key="cidades" />
    <StateRegistrationPanel v-else-if="isStateRoute" key="estados" />
    <CadastroTipoPagamento v-else-if="isTipoPagamentoRoute" key="tipos-pagamento" />
    <CadastroClientes v-else-if="isCustomerRoute" key="clientes" />
    <RelatorioContasReceberPanel
      v-else-if="isRelatorioContasReceberRoute"
      key="relatorio-contas-a-receber"
    />
    <HomeErpPanel v-else key="home-panel" />
  </Transition>

  <AgenteIaWidget />
  <GlobalPreloaderOverlay />
</template>

<script setup>
import { computed, watch } from "vue";
import { useRoute } from "vue-router";
import NavbarErp from "@/shared/components/NavbarErp.vue";
import HomeErpPanel from "../components/HomeErpPanel.vue";
import AgenteIaView from "@/shared/AgentedeIAIcon/components/AgenteIaView.vue";
import AgenteIaWidget from "@/shared/AgentedeIAIcon/components/AgenteIaWidget.vue";
import GlobalPreloaderOverlay from "@/shared/GlobalPreloader/components/GlobalPreloaderOverlay.vue";
import { useGlobalPreloader } from "@/shared/GlobalPreloader/composables/useGlobalPreloader.js";
import CadastrosFiscaisPanel from "@/shared/CadastroFiscais/components/CadastroFiscaisPanel.vue";
import EmissorNfePanel from "@/modules/emissor-fiscal/components/EmissorNfePanel.vue";
import { EMISSOR_NFE_ROUTES } from "@/modules/emissor-fiscal/services/emissorNfeService.js";
import SaidasNotasPanel from "@/modules/notas-saidas/components/SaidasNotasPanel.vue";
import { SAIDAS_NOTAS_ROUTES } from "@/modules/notas-saidas/services/saidasNotasService.js";
import CrmDashboardPanel from "@/modules/CRM-clientes/components/CrmDashboardPanel.vue";
import { CRM_ROUTES } from "@/modules/CRM-clientes/services/crmService.js";
import ContasReceberPanel from "@/modules/contas-receber/components/ContasReceberPanel.vue";
import { CONTAS_RECEBER_ROUTES } from "@/modules/contas-receber/services/contasReceberService.js";
import PlanoContasCentrosCustoPanel from "@/modules/financeiro-contabil/components/PlanoContasCentrosCustoPanel.vue";
import { PLANO_CONTAS_CENTROS_CUSTO_ROUTES } from "@/modules/financeiro-contabil/services/planoContasCentrosCustoService.js";

import StateRegistrationPanel from "@/shared/components/ControlesPessoas/StateRegistrationPanel.vue";
import CityRegistrationPanel from "@/shared/components/ControlesPessoas/CityRegistration.vue";
import NeighborhoodRegistrationPanel from "@/shared/components/ControlesPessoas/NeighborhoodsPanel.vue";
import CadastroTipoPagamento from "@/shared/components/ControlesPessoas/CadastroTipoPagamentos.vue";
import CadastroClientes from "@/modules/cadastros-gerais/pessoas/cadastro-clientes/components/CadastroClientes.vue";
import CadastroPerfilCliente from "@/shared/components/ControlesPessoas/CadastroPerfilCliente.vue";
import Tipodeoperacao from "@/shared/components/ControlesPessoas/Tipodeoperacao.vue";
import ProdutosFiscaisPanel from "@/modules/produtos-fiscais/components/ProdutosFiscaisPanel.vue";
import CadastroProdutosSection from "@/modules/cadastro-produtos/components/CadastroProdutosSection.vue";
import RelatorioClientes from "@/modules/cadastros-gerais/pessoas/relatorios-gerais/relatorio-clientes/components/RelatorioClientes.vue";
import CadastroDepartamento from "@/shared/components/ControlesPessoas/CadastroDepartamento.vue";
import CadastroFuncionario from "@/modules/cadastros-gerais/cadastro-funcionarios/components/CadastroFuncionarios.vue";
import CadastroUsuario from "@/modules/cadastros-gerais/cadastro-usuarios/components/CadastroUsuario.vue";
import RelatorioContasReceberPanel from "@/modules/relatorios-financeiros/components/RelatorioContasReceberPanel.vue";
import { RELATORIOS_CONTAS_RECEBER_ROUTES } from "@/modules/relatorios-financeiros/services/relatorioContasReceberService.js";
import NotificacoesCobrancaPanel from "@/modules/notificacoes-cobranca/components/NotificacoesCobrancaPanel.vue";
import NotificacoesRoboPanel from "@/modules/robo-notificador/components/NotificacoesRoboPanel.vue";
import RagDocumentosPanel from "@/modules/rag-documentos/components/RagDocumentosPanel.vue";

const route = useRoute();
const { mostrarPreloader, esconderPreloader } = useGlobalPreloader();

const isNeighborhoodRoute = computed(
  () => route.name === "bairros" || route.path === "/cadastros/bairros"
);

const isCityRoute = computed(
  () => route.name === "cidades" || route.path === "/cadastros/cidades"
);

const isStateRoute = computed(
  () => route.name === "estados" || route.path === "/cadastros/estados"
);

const isTipoPagamentoRoute = computed(
  () =>
    route.name === "tipos-pagamento" ||
    route.path === "/cadastros/tipos-pagamento"
);

const isCustomerRoute = computed(
  () => route.name === "clientes" || route.path === "/cadastros/clientes"
);

const isPerfilClienteRoute = computed(
  () =>
    route.name === "perfis-cliente" ||
    route.path === "/cadastros/perfis-cliente"
);

const isTipoOperacaoRoute = computed(
  () =>
    route.name === "tipos-operacao" ||
    route.path === "/cadastros/tipos-operacao"
);

const isRelatorioClientesRoute = computed(
  () =>
    [
      "/cadastros/relatorios/clientes",
      "/cadastros-gerais/pessoas/relatorios-gerais/relatorio-clientes",
    ].includes(route.path) || route.name === "relatorio-clientes"
);

const isDepartamentoRoute = computed(
  () =>
    route.name === "departamentos" ||
    route.path === "/cadastros/departamentos"
);

const isFuncionarioRoute = computed(
  () =>
    route.name === "funcionarios" ||
    route.path === "/cadastros/funcionarios"
);

const isUsuarioRoute = computed(
  () => route.name === "usuarios" || route.path === "/cadastros/usuarios"
);

const isAgenteIaRoute = computed(
  () => route.name === "agente-ia" || route.path === "/agente-ia"
);

const isRagDocumentosRoute = computed(
  () => route.name === "rag-documentos" || route.path === "/rag-documentos"
);

const isNotificacoesRoboRoute = computed(
  () =>
    route.name === "notificacoes-robo" ||
    route.path === "/notificacoes-robo"
);

const isFiscalCadastrosRoute = computed(
  () => route.path === "/cadastros/fiscal" || route.name === "cadastros-fiscal"
);

const isProdutosFiscaisRoute = computed(
  () =>
    route.path === "/cadastros/produtos-fiscais" ||
    route.name === "produtos-fiscais"
);

const isCadastroProdutosRoute = computed(
  () =>
    [
      "/cadastro-produtos",
      "/cadastros/produtos",
      "/estoque/cadastro-produtos",
    ].includes(route.path) ||
    route.name === "cadastro-produtos" ||
    route.name === "CadastroProdutos"
);

const isEmissorNfeRoute = computed(
  () =>
    route.path === EMISSOR_NFE_ROUTES.emissorNfe ||
    route.path === "/fiscal/emitir-nfe" ||
    route.name === "emissor-nfe" ||
    route.name === "emitir-notas"
);

const isSaidasNotasRoute = computed(
  () =>
    route.path === SAIDAS_NOTAS_ROUTES.saidasNotas ||
    route.path === "/comercial/saidas-notas" ||
    route.name === "saidas-notas"
);

const isCrmRoute = computed(
  () =>
    route.path === CRM_ROUTES.dashboard ||
    route.path === "/crm/dashboard" ||
    route.name === "crm-dashboard"
);

const isContasReceberRoute = computed(
  () =>
    route.path === CONTAS_RECEBER_ROUTES.contasReceber ||
    route.name === "contas-a-receber"
);

const isPlanoContasCentrosCustoRoute = computed(
  () =>
    route.path === PLANO_CONTAS_CENTROS_CUSTO_ROUTES.cadastro ||
    route.path === "/financeiro/plano-contas-centros-custo" ||
    route.name === "plano-contas-centros-custo"
);

const isRelatorioContasReceberRoute = computed(
  () =>
    route.path === RELATORIOS_CONTAS_RECEBER_ROUTES.contasReceber ||
    route.path === "/relatorios/contas-a-receber" ||
    route.name === "relatorio-contas-a-receber"
);

const isNotificacoesCobranca = computed(
  () =>
    route.name === "notificacoes-cobranca" ||
    route.path === "/financeiro/notificacoes-cobranca"
);

watch(
  () => route.fullPath,
  async (novoPath, antigoPath) => {
    if (!antigoPath || novoPath === antigoPath) return;

    const indoParaAgente =
      String(novoPath).startsWith("/agente-ia") ||
      String(novoPath).startsWith("/rag-documentos");
    const voltandoDeAgente =
      String(antigoPath).startsWith("/agente-ia") ||
      String(antigoPath).startsWith("/rag-documentos");

    if (indoParaAgente || voltandoDeAgente) {
      mostrarPreloader({
        titulo: indoParaAgente ? "Agente IA ERP" : "Carregando painel",
        subtitulo: indoParaAgente
          ? "Preparando assistente..."
          : "Aguardando carregamento da tela...",
        iconeBootstrap: indoParaAgente ? "bi-robot" : "bi-cpu-fill",
        duracaoMinimaMs: 220,
      });
      await esconderPreloader();
    }
  }
);
</script>

<style scoped>
.erp-painel-fade-enter-active,
.erp-painel-fade-leave-active {
  transition: opacity 0.18s ease;
}

.erp-painel-fade-enter-from,
.erp-painel-fade-leave-to {
  opacity: 0;
}
</style>