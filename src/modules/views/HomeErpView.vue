<!-- src/modules/views/HomeErpView.vue -->
<template>
  <NavbarErp />

  <AgenteIaView v-if="isAgenteIaRoute" />
  <RelatorioClientes v-else-if="isRelatorioClientesRoute" />
  <CadastroFuncionario v-else-if="isFuncionarioRoute" />
  <CadastroUsuario v-else-if="isUsuarioRoute" />
  <CadastroDepartamento v-else-if="isDepartamentoRoute" />
  <Tipodeoperacao v-else-if="isTipoOperacaoRoute" />
  <CadastroPerfilCliente v-else-if="isPerfilClienteRoute" />
  <NeighborhoodRegistrationPanel v-else-if="isNeighborhoodRoute" />
  <CityRegistrationPanel v-else-if="isCityRoute" />
  <StateRegistrationPanel v-else-if="isStateRoute" />
  <CadastroTipoPagamento v-else-if="isTipoPagamentoRoute" />
  <CadastroClientes v-else-if="isCustomerRoute" />
  <HomeErpPanel v-else />

  <AgenteIaWidget />
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import NavbarErp from "@/shared/components/NavbarErp.vue";
import HomeErpPanel from "../components/HomeErpPanel.vue";
import AgenteIaView from "@/shared/AgentedeIAIcon/components/AgenteIaView.vue";
import AgenteIaWidget from "@/shared/AgentedeIAIcon/components/AgenteIaWidget.vue";

import StateRegistrationPanel from "@/shared/components/ControlesPessoas/StateRegistrationPanel.vue";
import CityRegistrationPanel from "@/shared/components/ControlesPessoas/CityRegistration.vue";
import NeighborhoodRegistrationPanel from "@/shared/components/ControlesPessoas/NeighborhoodsPanel.vue";
import CadastroTipoPagamento from "@/shared/components/ControlesPessoas/CadastroTipoPagamentos.vue";
import CadastroClientes from "@/modules/cadastros-gerais/pessoas/cadastro-clientes/components/CadastroClientes.vue";
import CadastroPerfilCliente from "@/shared/components/ControlesPessoas/CadastroPerfilCliente.vue";
import Tipodeoperacao from "@/shared/components/ControlesPessoas/Tipodeoperacao.vue";
import RelatorioClientes from "@/modules/cadastros-gerais/pessoas/relatorios-gerais/relatorio-clientes/components/RelatorioClientes.vue";
import CadastroDepartamento from "@/shared/components/ControlesPessoas/CadastroDepartamento.vue";
import CadastroFuncionario from "@/modules/cadastros-gerais/cadastro-funcionarios/components/CadastroFuncionarios.vue";
import CadastroUsuario from "@/modules/cadastros-gerais/cadastro-usuarios/components/CadastroUsuario.vue";

const route = useRoute();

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
</script>