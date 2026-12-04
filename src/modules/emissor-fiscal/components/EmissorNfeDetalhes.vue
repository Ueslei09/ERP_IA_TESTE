<!-- src/components/emissor-nfe/EmissorNfeDetalhes.vue -->
<script setup>
defineProps({
  nota: { type: Object, default: null },
});
</script>

<template>
  <div v-if="nota" style="border: 1px solid #ddd; border-radius: 8px; padding: 16px;">
    <h3 style="margin-top: 0; font-size: 16px;">Detalhes da NF-e #{{ nota.numero_nfe }}</h3>

    <div style="font-size: 13px; margin-bottom: 8px;">
      <div><strong>Status:</strong> {{ nota.status }}</div>
      <div><strong>Modo:</strong> {{ nota.modo_emissor }} ({{ nota.ambiente }})</div>
      <div><strong>Protocolo:</strong> {{ nota.protocolo }}</div>
      <div><strong>Mensagem:</strong> {{ nota.mensagem_sefaz }}</div>
    </div>

    <pre
      style="background: #111827; color: #f9fafb; padding: 12px; border-radius: 6px; font-size: 11px; overflow-x: auto; margin: 0;"
    >{{ nota.xml_resumo }}</pre>
  </div>
</template>