<script setup>
import { onMounted } from "vue";
import { useRelatorioContasReceber } from "../composables/useRelatorioContasReceber.js";
import RelatorioContasReceberKpis from "./RelatorioContasReceberKpis.vue";
import RelatorioContasReceberGraficos from "./RelatorioContasReceberGraficos.vue";
import RelatorioContasReceberTabela from "./RelatorioContasReceberTabela.vue";

const {
  registrosFiltrados,
  filtros,
  kpis,
  dadosGraficoCompetencia,
  dadosGraficoSituacao,
  carregando,
  erro,
  formatarMoeda,
  formatarData,
  voltarHome,
  limparFiltros,
  carregarRelatorio,
} = useRelatorioContasReceber();

onMounted(() => {
  carregarRelatorio();
});
</script>

<template>
  <section class="container-fluid py-3 py-md-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="mb-1 fw-bold text-dark">
          <i class="bi bi-bar-chart-steps me-2 text-primary"></i>
          Relatório Contas a Receber (BI)
        </h4>
        <p class="text-muted small mb-0">
          Indicadores, gráficos e relatório detalhado das parcelas de Contas a Receber.
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2 w-100 w-sm-auto justify-content-sm-end">
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm"
          @click="voltarHome"
        >
          <i class="bi bi-house-door me-1"></i>
          Voltar ao Home
        </button>

        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="carregando"
          @click="carregarRelatorio"
        >
          <i class="bi bi-arrow-clockwise me-1"></i>
          {{ carregando ? "Atualizando..." : "Atualizar" }}
        </button>
      </div>
    </div>

    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-2 align-items-end">
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label small fw-semibold mb-1">Status</label>
            <select v-model="filtros.status" class="form-select form-select-sm">
              <option value="todos">Todos os status</option>
              <option value="aberto">Aberto</option>
              <option value="pendente">Pendente</option>
              <option value="parcial">Parcial</option>
              <option value="pago">Pago / Recebido</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label small fw-semibold mb-1">Vencimento De</label>
            <input
              v-model="filtros.dataInicio"
              type="date"
              class="form-control form-control-sm"
            />
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label small fw-semibold mb-1">Vencimento Até</label>
            <input
              v-model="filtros.dataFim"
              type="date"
              class="form-control form-control-sm"
            />
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label small fw-semibold mb-1">Buscar Cliente / Documento</label>
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-white">
                <i class="bi bi-search"></i>
              </span>
              <input
                v-model="filtros.busca"
                type="text"
                class="form-control"
                placeholder="Nome do cliente, chave NF-e ou ID..."
              />
              <button
                type="button"
                class="btn btn-outline-secondary"
                title="Limpar filtros"
                @click="limparFiltros"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="erro" class="alert alert-danger" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ erro }}
    </div>

    <div v-if="carregando" class="text-center py-5 text-muted">
      <div class="spinner-border spinner-border-sm me-2"></div>
      Carregando relatório e gráficos...
    </div>

    <template v-else>
      <RelatorioContasReceberKpis :kpis="kpis" :formatar-moeda="formatarMoeda" />

      <RelatorioContasReceberGraficos
        :dados-competencia="dadosGraficoCompetencia"
        :dados-situacao="dadosGraficoSituacao"
      />

      <RelatorioContasReceberTabela
        :itens="registrosFiltrados"
        :formatar-moeda="formatarMoeda"
        :formatar-data="formatarData"
      />
    </template>
  </section>
</template>