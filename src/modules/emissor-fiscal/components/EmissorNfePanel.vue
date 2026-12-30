<!-- src/modules/emissor-fiscal/components/EmissorNfePanel.vue -->
<script setup>
import { onMounted } from "vue";
import { useEmissorNfe } from "../composables/useEmissorNfe.js";
import EmissorNfeForm from "./EmissorNfeForm.vue";
import EmissorNfeItens from "./EmissorNfeItens.vue";
import EmissorNfeHistorico from "./EmissorNfeHistorico.vue";
import EmissorNfeDetalhes from "./EmissorNfeDetalhes.vue";

const {
  produtos,
  notas,
  notaSelecionada,
  itensNota,
  form,
  clientesEncontrados,
  buscandoClientes,
  formasPagamento,
  vendedoresAtivos,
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
  buscarClientes,
  selecionarCliente,
  carregarDados,
  adicionarProduto,
  removerItem,
  selecionarNota,
  emitirNota,
} = useEmissorNfe();

onMounted(() => {
  carregarDados();
});
</script>

<template>
  <div class="container-fluid py-4 px-3 px-md-4" style="max-width: 1320px;">
    <!-- Cabeçalho -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
      <div>
        <h4 class="mb-1 fw-bold">
          <i class="bi bi-receipt me-2 text-primary"></i>
          Emissor de NF-e (Simulação / Homologação)
        </h4>
        <p class="text-muted small mb-0">
          Emita notas fiscais usando produtos, NCM, CFOP, regras tributárias e vínculo de vendedor para o CRM.
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-outline-secondary" @click="voltarHome">
          <i class="bi bi-arrow-left me-1"></i>
          Voltar ao Home
        </button>
        <button
          type="button"
          class="btn btn-outline-primary"
          :disabled="carregando"
          @click="carregarDados"
        >
          <span v-if="carregando" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-arrow-clockwise me-1"></i>
          {{ carregando ? "Atualizando..." : "Atualizar" }}
        </button>
      </div>
    </div>

    <!-- Alertas -->
    <div
      v-if="erro"
      class="alert alert-danger alert-dismissible fade show d-flex align-items-center mb-4"
      role="alert"
    >
      <i class="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
      <div class="flex-grow-1">{{ erro }}</div>
      <button type="button" class="btn-close" @click="erro = ''"></button>
    </div>

    <div
      v-if="sucesso"
      class="alert alert-success alert-dismissible fade show d-flex align-items-center mb-4"
      role="alert"
    >
      <i class="bi bi-check-circle-fill me-2 fs-5"></i>
      <div class="flex-grow-1">{{ sucesso }}</div>
      <button type="button" class="btn-close" @click="sucesso = ''"></button>
    </div>

    <!-- Layout Principal -->
    <div class="row g-4 align-items-start">
      <div class="col-12 col-lg-7">
        <form class="card border-0 shadow-sm" @submit.prevent="emitirNota">
          <div class="card-body">
            <EmissorNfeForm
              v-model:form="form"
              :clientes="clientesEncontrados"
              :buscando-clientes="buscandoClientes"
              :formas-pagamento="formasPagamento"
              :vendedores="vendedoresAtivos"
              :alerta-comissao-vendedor="alertaComissaoVendedor"
              @buscar-cliente="buscarClientes"
              @selecionar-cliente="selecionarCliente"
            />

            <hr class="my-4" />

            <EmissorNfeItens
              v-model:produtoIdSelecionado="produtoIdSelecionado"
              v-model:quantidade="quantidade"
              :produtos="produtos"
              :itens="itensNota"
              :totais="totais"
              :formatar-moeda="formatarMoeda"
              @adicionar="adicionarProduto"
              @remover="removerItem"
            />

            <button
              type="submit"
              class="btn btn-primary w-100 py-2 fw-semibold mt-4"
              :disabled="emitindo"
            >
              <span v-if="emitindo" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-send-check me-2"></i>
              {{ emitindo ? "Emitindo NF-e..." : "Emitir NF-e (Simulação / Homologação)" }}
            </button>
          </div>
        </form>
      </div>

      <div class="col-12 col-lg-5 d-flex flex-column gap-4">
        <EmissorNfeHistorico
          :notas="notas"
          :nota-selecionada="notaSelecionada"
          :formatar-moeda="formatarMoeda"
          :vendedores="vendedoresAtivos"
          @selecionar="selecionarNota"
        />

        <EmissorNfeDetalhes
          :nota="notaSelecionada"
          :vendedores="vendedoresAtivos"
        />
      </div>
    </div>
  </div>
</template>