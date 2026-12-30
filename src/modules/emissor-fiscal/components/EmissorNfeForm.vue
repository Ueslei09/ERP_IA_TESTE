<!-- src/components/emissor-nfe/EmissorNfeForm.vue -->
<script setup>
const form = defineModel("form", { required: true });

const props = defineProps({
  clientes: { type: Array, default: () => [] },
  buscandoClientes: { type: Boolean, default: false },
  formasPagamento: { type: Array, default: () => [] },
  vendedores: { type: Array, default: () => [] },
  alertaComissaoVendedor: { type: String, default: "" },
});

const emit = defineEmits(["buscar-cliente", "selecionar-cliente"]);

function aoInputNome() {
  emit("buscar-cliente", form.value.destinatario_nome || "");
}

function aoFocarNome() {
  emit("buscar-cliente", form.value.destinatario_nome || "");
}

function escolherCliente(cli) {
  emit("selecionar-cliente", cli);
}

function formatarTipo(tipo) {
  return String(tipo || "").replaceAll("_", " ");
}
</script>

<template>
  <div>
    <h5 class="mb-3 fw-semibold">
      <i class="bi bi-file-earmark-plus me-2 text-primary"></i>
      Nova NF-e
    </h5>

    <div class="row g-3 mb-3">
      <div class="col-12 col-md-10 position-relative">
        <label class="form-label fw-medium small">
          Destinatário (Nome / Razão Social) <span class="text-danger">*</span>
        </label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-person-search"></i></span>
          <input
            v-model="form.destinatario_nome"
            type="text"
            class="form-control"
            placeholder="Digite nome ou CPF/CNPJ para buscar cliente..."
            @focus="aoFocarNome"
            @input="aoInputNome"
          />
        </div>

        <div
          v-if="props.buscandoClientes"
          class="form-text text-muted"
        >
          <span class="spinner-border spinner-border-sm me-1"></span>
          Buscando clientes...
        </div>

        <ul
          v-if="props.clientes.length"
          class="list-group position-absolute w-100 shadow-sm mt-1"
          style="z-index: 20; max-height: 220px; overflow-y: auto;"
        >
          <li
            v-for="cli in props.clientes"
            :key="cli.id"
            class="list-group-item list-group-item-action small"
            style="cursor: pointer;"
            @mousedown.prevent="escolherCliente(cli)"
          >
            <strong class="text-dark">{{ cli.nome_completo }}</strong>
            <span class="text-muted"> — {{ cli.cpf_cnpj || "Sem doc" }}</span>
          </li>
        </ul>
      </div>

      <div class="col-12 col-md-2">
        <label class="form-label fw-medium small">UF</label>
        <input
          v-model="form.destinatario_uf"
          type="text"
          maxlength="2"
          class="form-control text-uppercase"
          @input="form.destinatario_uf = String(form.destinatario_uf || '').toUpperCase()"
        />
      </div>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-12 col-md-6">
        <label class="form-label fw-medium small">CPF / CNPJ (opcional)</label>
        <input
          v-model="form.destinatario_doc"
          type="text"
          class="form-control"
          placeholder="Somente números"
        />
      </div>

      <div class="col-12 col-md-6">
        <label class="form-label fw-medium small">Natureza da Operação</label>
        <input
          v-model="form.natureza_operacao"
          type="text"
          class="form-control"
        />
      </div>
    </div>

    <div class="row g-3">
      <div class="col-12 col-md-6">
        <label class="form-label fw-medium small">
          Forma de Pagamento (Contas a Receber)
        </label>
        <select v-model="form.forma_pagamento_id" class="form-select">
          <option value="">Padrão automática / Não informada</option>
          <option
            v-for="fp in props.formasPagamento"
            :key="fp.id"
            :value="fp.id"
          >
            {{ fp.nome || fp.descricao || `Forma #${fp.id}` }}
          </option>
        </select>
      </div>

      <div class="col-12 col-md-6">
        <label class="form-label fw-medium small">
          <i class="bi bi-person-badge me-1 text-primary"></i>
          Vendedor / Responsável (CRM)
        </label>
        <select v-model="form.funcionario_id" class="form-select">
          <option :value="null">Sem vendedor (venda avulsa)</option>
          <option
            v-for="vend in props.vendedores"
            :key="vend.id"
            :value="vend.id"
          >
            {{ vend.nome_completo }}
            <template v-if="vend.tipo_funcionario">
              ({{ formatarTipo(vend.tipo_funcionario) }})
            </template>
          </option>
        </select>
        <div v-if="props.alertaComissaoVendedor" class="form-text text-warning-emphasis">
          <i class="bi bi-exclamation-triangle me-1"></i>
          {{ props.alertaComissaoVendedor }}
        </div>
      </div>
    </div>
  </div>
</template>