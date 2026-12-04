<!-- src/components/emissor-nfe/EmissorNfeForm.vue -->
<script setup>
const form = defineModel("form", { required: true });

const props = defineProps({
  clientes: { type: Array, default: () => [] },
  buscandoClientes: { type: Boolean, default: false },
  formasPagamento: { type: Array, default: () => [] },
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
</script>

<template>
  <div>
    <h2 style="margin-top: 0; font-size: 18px;">Nova NF-e</h2>

    <div style="display: grid; grid-template-columns: 1fr 110px; gap: 12px; margin-bottom: 12px;">
      <div style="position: relative;">
        <label style="display: block; font-size: 13px; margin-bottom: 4px;">
          Destinatário (Nome / Razão Social)*
        </label>
        <input
          v-model="form.destinatario_nome"
          type="text"
          placeholder="Digite nome ou CPF/CNPJ para buscar cliente..."
          style="width: 100%; padding: 8px; box-sizing: border-box;"
          @focus="aoFocarNome"
          @input="aoInputNome"
        />

        <div
          v-if="props.buscandoClientes"
          style="font-size: 12px; color: #666; margin-top: 4px;"
        >
          Buscando clientes...
        </div>

        <ul
          v-if="props.clientes.length"
          style="
            position: absolute;
            z-index: 20;
            left: 0;
            right: 0;
            list-style: none;
            margin: 4px 0 0;
            padding: 0;
            background: #fff;
            border: 1px solid #bbb;
            border-radius: 6px;
            max-height: 210px;
            overflow-y: auto;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          "
        >
          <li
            v-for="cli in props.clientes"
            :key="cli.id"
            style="padding: 8px 10px; cursor: pointer; border-bottom: 1px solid #f0f0f0; font-size: 13px;"
            @mousedown.prevent="escolherCliente(cli)"
          >
            <strong>{{ cli.nome_completo }}</strong>
            <span style="color: #555;"> — {{ cli.cpf_cnpj }}</span>
          </li>
        </ul>
      </div>

      <div>
        <label style="display: block; font-size: 13px; margin-bottom: 4px;">UF</label>
        <input
          v-model="form.destinatario_uf"
          type="text"
          maxlength="2"
          style="width: 100%; padding: 8px; box-sizing: border-box;"
          @input="form.destinatario_uf = String(form.destinatario_uf || '').toUpperCase()"
        />
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
      <div>
        <label style="display: block; font-size: 13px; margin-bottom: 4px;">
          CPF / CNPJ (opcional)
        </label>
        <input
          v-model="form.destinatario_doc"
          type="text"
          placeholder="Somente números"
          style="width: 100%; padding: 8px; box-sizing: border-box;"
        />
      </div>

      <div>
        <label style="display: block; font-size: 13px; margin-bottom: 4px;">
          Natureza da Operação
        </label>
        <input
          v-model="form.natureza_operacao"
          type="text"
          style="width: 100%; padding: 8px; box-sizing: border-box;"
        />
      </div>
    </div>

    <div>
      <label style="display: block; font-size: 13px; margin-bottom: 4px;">
        Forma de Pagamento (Contas a Receber)
      </label>
      <select
        v-model="form.forma_pagamento_id"
        style="width: 100%; padding: 8px; box-sizing: border-box;"
      >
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
  </div>
</template>