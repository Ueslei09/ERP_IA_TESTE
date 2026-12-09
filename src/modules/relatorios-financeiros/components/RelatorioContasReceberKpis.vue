<script setup>
defineProps({
  kpis: { type: Object, required: true },
  formatarMoeda: { type: Function, required: true },
});
</script>

<template>
  <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 mb-4">
    <div class="col">
      <div class="card border-0 shadow-sm h-100">
        <div class="card-body d-flex justify-content-between align-items-start">
          <div>
            <div class="text-muted small fw-semibold">Total Original</div>
            <div class="fs-5 fw-bold text-dark mt-1">
              {{ formatarMoeda(kpis.totalOriginal) }}
            </div>
            <div class="text-muted small mt-1">
              <i class="bi bi-file-earmark-text me-1"></i>{{ kpis.quantidade }} título(s)
            </div>
          </div>
          <span class="badge bg-primary-subtle text-primary p-2 fs-5 rounded-3">
            <i class="bi bi-receipt"></i>
          </span>
        </div>
      </div>
    </div>

    <div class="col">
      <div class="card border-0 shadow-sm h-100">
        <div class="card-body d-flex justify-content-between align-items-start">
          <div>
            <div class="text-muted small fw-semibold">Total Recebido</div>
            <div class="fs-5 fw-bold text-success mt-1">
              {{ formatarMoeda(kpis.totalRecebido) }}
            </div>
            <div class="text-muted small mt-1">
              <i class="bi bi-check-circle me-1"></i>{{ kpis.percentualRecebido }}% baixado
            </div>
          </div>
          <span class="badge bg-success-subtle text-success p-2 fs-5 rounded-3">
            <i class="bi bi-cash-coin"></i>
          </span>
        </div>
      </div>
    </div>

    <div class="col">
      <div class="card border-0 shadow-sm h-100">
        <div class="card-body d-flex justify-content-between align-items-start">
          <div>
            <div class="text-muted small fw-semibold">Saldo em Aberto</div>
            <div class="fs-5 fw-bold text-danger mt-1">
              {{ formatarMoeda(kpis.totalAberto) }}
            </div>
            <div class="text-muted small mt-1">
              <i class="bi bi-clock me-1"></i>{{ kpis.qtdAbertos }} em aberto
            </div>
          </div>
          <span class="badge bg-danger-subtle text-danger p-2 fs-5 rounded-3">
            <i class="bi bi-exclamation-circle"></i>
          </span>
        </div>
      </div>
    </div>

    <div class="col">
      <div class="card border-0 shadow-sm h-100">
        <div class="card-body d-flex justify-content-between align-items-start">
          <div>
            <div class="text-muted small fw-semibold">Ticket Médio</div>
            <div class="fs-5 fw-bold text-primary mt-1">
              {{ formatarMoeda(kpis.ticketMedio) }}
            </div>
            <div class="text-muted small mt-1">
              <i class="bi bi-calendar-x me-1"></i>Vencido: {{ formatarMoeda(kpis.totalVencido) }}
            </div>
          </div>
          <span class="badge bg-info-subtle text-info-emphasis p-2 fs-5 rounded-3">
            <i class="bi bi-graph-up-arrow"></i>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>