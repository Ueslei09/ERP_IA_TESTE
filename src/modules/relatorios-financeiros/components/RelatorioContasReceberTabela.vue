<script setup>
defineProps({
  itens: { type: Array, default: () => [] },
  formatarMoeda: { type: Function, required: true },
  formatarData: { type: Function, required: true },
});

function nomeCliente(item) {
  if (item?.cliente_nome) return item.cliente_nome;
  const obj = Array.isArray(item?.clientes) ? item.clientes[0] : item?.clientes;
  if (obj?.nome_completo) return obj.nome_completo;
  return item?.cliente_id ? `Cliente #${item.cliente_id}` : "Sem cliente";
}

function badgeClasse(status) {
  const s = String(status || "aberto").trim().toLowerCase();
  if (["recebido", "pago", "liquidado"].includes(s)) {
    return "bg-success-subtle text-success";
  }
  if (s === "cancelado") {
    return "bg-secondary-subtle text-secondary";
  }
  return "bg-warning-subtle text-warning-emphasis";
}
</script>

<template>
  <div class="card border-0 shadow-sm">
    <div class="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
      <span class="fw-semibold">
        <i class="bi bi-table me-2 text-primary"></i>
        Relatório Analítico de Contas a Receber
      </span>
      <span class="badge bg-light text-dark border">
        <i class="bi bi-list-check me-1"></i>{{ itens.length }} registro(s)
      </span>
    </div>

    <div class="card-body p-0">
      <div class="table-responsive">
        <table class="table table-hover table-sm align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Documento</th>
              <th>Cliente</th>
              <th class="text-center">Parcela</th>
              <th>Emissão</th>
              <th>Vencimento</th>
              <th class="text-end">Valor Original</th>
              <th class="text-end">Recebido</th>
              <th class="text-end">Saldo</th>
              <th class="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!itens.length">
              <td colspan="9" class="text-center py-4 text-muted small">
                <i class="bi bi-inbox me-1"></i>
                Nenhum registro encontrado para o filtro selecionado.
              </td>
            </tr>

            <tr v-for="item in itens" :key="item.id">
              <td
                class="font-monospace small text-truncate"
                style="max-width: 220px;"
                :title="item.documento_referencia || `#${item.id}`"
              >
                <i class="bi bi-file-earmark-spreadsheet me-1 text-muted"></i>
                {{ item.documento_referencia || `#${item.id}` }}
              </td>
              <td class="small text-nowrap">
                <i class="bi bi-person me-1 text-muted"></i>
                {{ nomeCliente(item) }}
              </td>
              <td class="text-center small font-monospace text-nowrap">
                {{ item.numero_parcela ?? 1 }}/{{ item.total_parcelas ?? 1 }}
              </td>
              <td class="small text-nowrap">{{ formatarData(item.data_emissao) }}</td>
              <td class="small text-nowrap">{{ formatarData(item.data_vencimento) }}</td>
              <td class="text-end small fw-semibold text-nowrap">
                {{ formatarMoeda(item.valor_original) }}
              </td>
              <td class="text-end small text-success text-nowrap">
                {{ formatarMoeda(item.valor_recebido) }}
              </td>
              <td class="text-end small text-danger fw-semibold text-nowrap">
                {{
                  formatarMoeda(
                    Math.max(
                      0,
                      Number(item.valor_original || 0) - Number(item.valor_recebido || 0)
                    )
                  )
                }}
              </td>
              <td class="text-center text-nowrap">
                <span class="badge rounded-pill" :class="badgeClasse(item.status)">
                  {{ item.status || "aberto" }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>