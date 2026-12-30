<!-- src/components/emissor-nfe/EmissorNfeDetalhes.vue -->
<script setup>
import { computed } from "vue";

const props = defineProps({
  nota: { type: Object, default: null },
  vendedores: { type: Array, default: () => [] },
});

const funcionarioIdResolvido = computed(
  () =>
    props.nota?.funcionario_id ??
    props.nota?.vendedor_id ??
    props.nota?.crm_vinculo?.funcionario_id ??
    null
);

const vendedorInfo = computed(() => {
  const id = funcionarioIdResolvido.value;
  if (!id) return null;
  return (props.vendedores || []).find((f) => String(f.id) === String(id)) || null;
});

const origemVinculo = computed(
  () => props.nota?.crm_vinculo?.origem || ""
);

const elegivelComissao = computed(() => {
  if (typeof props.nota?.crm_vinculo?.elegivel_comissao === "boolean") {
    return props.nota.crm_vinculo.elegivel_comissao;
  }
  if (!vendedorInfo.value) return false;
  const tipo = String(vendedorInfo.value.tipo_funcionario || "").toLowerCase();
  return tipo !== "neutro" && Boolean(vendedorInfo.value.comissao_ativa);
});
</script>

<template>
  <div v-if="nota" class="card border-0 shadow-sm">
    <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
      <h6 class="mb-0 fw-semibold">
        <i class="bi bi-receipt-cutoff me-2 text-primary"></i>
        Detalhes da NF-e #{{ nota.numero_nfe }}
      </h6>
      <span class="badge text-bg-secondary">{{ nota.status }}</span>
    </div>

    <div class="card-body">
      <div class="row g-2 small mb-3">
        <div class="col-12 col-sm-6">
          <strong>Modo:</strong> {{ nota.modo_emissor }} ({{ nota.ambiente }})
        </div>
        <div class="col-12 col-sm-6">
          <strong>Protocolo:</strong> {{ nota.protocolo || "—" }}
        </div>
        <div class="col-12">
          <strong>Mensagem:</strong> {{ nota.mensagem_sefaz || "—" }}
        </div>
      </div>

      <div class="border rounded p-2 bg-light-subtle small mb-3">
        <div class="fw-semibold text-secondary text-uppercase mb-1">
          <i class="bi bi-person-badge me-1"></i>
          Vínculo CRM / Vendedor
        </div>
        <div v-if="funcionarioIdResolvido" class="d-flex flex-wrap align-items-center gap-2">
          <span class="fw-medium">
            {{ vendedorInfo?.nome_completo || `Funcionário #${funcionarioIdResolvido}` }}
          </span>
          <span v-if="vendedorInfo?.tipo_funcionario" class="badge text-bg-primary text-capitalize">
            {{ String(vendedorInfo.tipo_funcionario).replaceAll("_", " ") }}
          </span>
          <span
            class="badge"
            :class="
              elegivelComissao
                ? 'bg-success-subtle text-success'
                : 'bg-warning-subtle text-warning-emphasis'
            "
          >
            {{ elegivelComissao ? "Elegível a comissão" : "Sem comissão" }}
          </span>
          <span v-if="origemVinculo" class="text-muted">
            (origem: {{ origemVinculo }})
          </span>
        </div>
        <div v-else class="text-muted">
          Venda avulsa (sem vendedor vinculado).
        </div>
      </div>

      <pre
        class="bg-dark text-light p-3 rounded small overflow-auto mb-0"
      >{{ nota.xml_resumo }}</pre>
    </div>
  </div>
</template>