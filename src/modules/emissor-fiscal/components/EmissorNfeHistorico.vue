<!-- src/components/emissor-nfe/EmissorNfeHistorico.vue -->
<script setup>
const props = defineProps({
  notas: { type: Array, required: true },
  notaSelecionada: { type: Object, default: null },
  formatarMoeda: { type: Function, required: true },
  vendedores: { type: Array, default: () => [] },
});

const emit = defineEmits(["selecionar"]);

function nomeVendedorNota(nota) {
  const id =
    nota?.funcionario_id ??
    nota?.vendedor_id ??
    nota?.crm_vinculo?.funcionario_id ??
    null;
  if (!id) return "Avulsa";
  const encontrado = (props.vendedores || []).find(
    (f) => String(f.id) === String(id)
  );
  return encontrado?.nome_completo || `Vendedor #${id}`;
}
</script>

<template>
  <div class="card border-0 shadow-sm">
    <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
      <h5 class="mb-0 fw-semibold">
        <i class="bi bi-clock-history me-2 text-primary"></i>
        Notas Emitidas
      </h5>
      <span class="badge text-bg-light border text-dark">{{ notas.length }}</span>
    </div>

    <div class="card-body">
      <p v-if="!notas.length" class="text-muted small mb-0">
        Nenhuma NF-e emitida até o momento.
      </p>

      <div
        v-else
        class="d-flex flex-column gap-2 overflow-auto"
        style="max-height: 320px;"
      >
        <div
          v-for="n in notas"
          :key="n.id"
          class="p-3 rounded border"
          :class="
            notaSelecionada?.id === n.id
              ? 'border-primary border-2 bg-primary-subtle bg-opacity-25'
              : 'border-light-subtle bg-white'
          "
          style="cursor: pointer;"
          @click="emit('selecionar', n)"
        >
          <div class="d-flex justify-content-between align-items-center gap-2">
            <strong class="small">NF-e #{{ n.numero_nfe }} (Série {{ n.serie_nfe }})</strong>
            <span class="fw-semibold small">{{ formatarMoeda(n.valor_total) }}</span>
          </div>

          <div class="small text-secondary mt-1">
            {{ n.destinatario_nome }}
            <span class="mx-1">•</span>
            <span class="badge text-bg-secondary">{{ n.status }}</span>
          </div>

          <div class="small text-muted mt-1 d-flex align-items-center gap-1">
            <i class="bi bi-person-badge"></i>
            <span>{{ nomeVendedorNota(n) }}</span>
          </div>

          <div class="small text-muted mt-1 text-break" style="font-size: 11px;">
            Chave: {{ n.chave_acesso }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>