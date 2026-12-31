<script setup>
import { onMounted } from "vue";
import { useCrmDashboard } from "../composables/useCrmDashboard.js";
import CrmMapaCalor from "./CrmMapaCalor.vue";

const {
  filtros,
  carregando,
  erro,
  escopoAplicado,
  resumo,
  rankingVendedores,
  carteiraClientes,
  regioesMapa,
  formatarMoeda,
  carregarDashboard,
} = useCrmDashboard();

onMounted(() => {
  carregarDashboard();
});

function badgeChurn(risco) {
  if (risco === "alto") return "text-bg-danger";
  if (risco === "medio") return "text-bg-warning";
  if (risco === "baixo") return "text-bg-success";
  return "text-bg-secondary";
}
</script>

<template>
  <div class="container-fluid py-4 px-3 px-md-4" style="max-width: 1360px;">
    <!-- Cabeçalho e Filtros -->
    <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
      <div>
        <h4 class="mb-1 fw-bold">
          <i class="bi bi-graph-up-arrow me-2 text-primary"></i>
          CRM Comercial & Carteira
        </h4>
        <div class="text-muted small">
          Escopo ativo: <span class="badge text-bg-light border text-dark">{{ escopoAplicado }}</span>
        </div>
      </div>

      <div class="d-flex flex-wrap gap-2 align-items-center">
        <input
          v-model="filtros.competencia"
          type="month"
          class="form-control form-control-sm"
          style="width: 165px;"
        />

        <select v-model="filtros.funcionario_id" class="form-select form-select-sm" style="width: 220px;">
          <option value="">Todos os vendedores</option>
          <option
            v-for="v in rankingVendedores"
            :key="v.funcionario_id"
            :value="String(v.funcionario_id)"
          >
            {{ v.nome_completo }}
          </option>
        </select>

        <button
          type="button"
          class="btn btn-primary btn-sm px-3"
          :disabled="carregando"
          @click="carregarDashboard"
        >
          <span v-if="carregando" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-arrow-clockwise me-1"></i>
          Atualizar
        </button>
      </div>
    </div>

    <div v-if="erro" class="alert alert-danger mb-4">{{ erro }}</div>

    <!-- KPIs -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Faturamento no Período</div>
            <div class="fs-4 fw-bold text-primary">{{ formatarMoeda(resumo.faturamento_total) }}</div>
            <div class="small text-muted">{{ resumo.qtd_notas }} NF-e • Ticket {{ formatarMoeda(resumo.ticket_medio) }}</div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Atingimento de Meta</div>
            <div class="fs-4 fw-bold text-success">{{ resumo.atingimento_meta_pct }}%</div>
            <div class="small text-muted">Meta: {{ formatarMoeda(resumo.meta_mensal_total) }}</div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Comissão Estimada</div>
            <div class="fs-4 fw-bold text-dark">{{ formatarMoeda(resumo.comissao_estimada_total) }}</div>
            <div class="small text-muted">Exclui perfil neutro / inativo</div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Saldo em Aberto (CR)</div>
            <div class="fs-4 fw-bold text-danger">{{ formatarMoeda(resumo.inadimplencia_aberta) }}</div>
            <div class="small text-muted">Avulsas: {{ resumo.vendas_avulsas_qtd }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mapa + Ranking -->
    <div class="row g-4 mb-4">
      <div class="col-12 col-xl-7">
        <CrmMapaCalor :regioes="regioesMapa" :formatar-moeda="formatarMoeda" />
      </div>

      <div class="col-12 col-xl-5">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-header bg-white py-3">
            <h6 class="mb-0 fw-semibold">
              <i class="bi bi-trophy me-2 text-warning"></i>
              Ranking de Vendedores
            </h6>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle small mb-0">
              <thead class="table-light">
                <tr>
                  <th>Vendedor</th>
                  <th class="text-end">Vendas</th>
                  <th class="text-end">Meta</th>
                  <th class="text-end">Comissão</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!rankingVendedores.length">
                  <td colspan="4" class="text-center text-muted py-4">Sem dados no período.</td>
                </tr>
                <tr v-for="v in rankingVendedores" :key="v.funcionario_id">
                  <td>
                    <div class="fw-semibold">{{ v.nome_completo }}</div>
                    <span
                      class="badge"
                      :class="v.elegivel_comissao ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'"
                    >
                      {{ v.elegivel_comissao ? v.tipo_funcionario : 'sem comissão' }}
                    </span>
                  </td>
                  <td class="text-end fw-semibold">{{ formatarMoeda(v.faturamento) }}</td>
                  <td class="text-end">{{ v.atingimento_meta_pct }}%</td>
                  <td class="text-end">{{ formatarMoeda(v.comissao_estimada) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Carteira de Clientes -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white py-3">
        <h6 class="mb-0 fw-semibold">
          <i class="bi bi-people me-2 text-primary"></i>
          Carteira de Clientes & Risco de Churn
        </h6>
      </div>
      <div class="table-responsive">
        <table class="table table-hover align-middle small mb-0">
          <thead class="table-light">
            <tr>
              <th>Cliente</th>
              <th class="text-end">Total Compras</th>
              <th class="text-end">Dias s/ Compra</th>
              <th class="text-center">Risco</th>
              <th class="text-end">Saldo Aberto</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!carteiraClientes.length">
              <td colspan="5" class="text-center text-muted py-4">Nenhum cliente encontrado.</td>
            </tr>
            <tr v-for="c in carteiraClientes" :key="c.documento || c.nome_completo">
              <td class="fw-medium">{{ c.nome_completo }}</td>
              <td class="text-end">{{ formatarMoeda(c.total_compras) }}</td>
              <td class="text-end">{{ c.dias_sem_compra ?? "—" }}</td>
              <td class="text-center">
                <span class="badge" :class="badgeChurn(c.risco_churn)">{{ c.risco_churn }}</span>
              </td>
              <td class="text-end text-danger">{{ formatarMoeda(c.saldo_aberto) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>