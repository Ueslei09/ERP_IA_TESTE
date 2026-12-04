<!-- src/components/emissor-nfe/EmissorNfeHistorico.vue -->
<script setup>
defineProps({
  notas: { type: Array, required: true },
  notaSelecionada: { type: Object, default: null },
  formatarMoeda: { type: Function, required: true },
});

const emit = defineEmits(["selecionar"]);
</script>

<template>
  <div style="border: 1px solid #ddd; border-radius: 8px; padding: 16px;">
    <h2 style="margin-top: 0; font-size: 18px;">Notas Emitidas ({{ notas.length }})</h2>

    <p v-if="!notas.length" style="color: #777; margin: 0;">
      Nenhuma NF-e emitida até o momento.
    </p>

    <div v-else style="display: flex; flex-direction: column; gap: 8px; max-height: 280px; overflow-y: auto;">
      <div
        v-for="n in notas"
        :key="n.id"
        :style="{
          padding: '10px',
          borderRadius: '6px',
          border: notaSelecionada?.id === n.id ? '2px solid #2563eb' : '1px solid #e5e7eb',
          cursor: 'pointer',
        }"
        @click="emit('selecionar', n)"
      >
        <div style="display: flex; justify-content: space-between;">
          <strong>NF-e #{{ n.numero_nfe }} (Série {{ n.serie_nfe }})</strong>
          <span>{{ formatarMoeda(n.valor_total) }}</span>
        </div>
        <div style="font-size: 13px; color: #4b5563;">
          {{ n.destinatario_nome }} • <span>{{ n.status }}</span>
        </div>
        <div style="font-size: 11px; color: #6b7280; margin-top: 4px; word-break: break-all;">
          Chave: {{ n.chave_acesso }}
        </div>
      </div>
    </div>
  </div>
</template>