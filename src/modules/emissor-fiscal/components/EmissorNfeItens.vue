<!-- src/components/emissor-nfe/EmissorNfeItens.vue -->
<script setup>
defineProps({
  produtos: { type: Array, required: true },
  itens: { type: Array, required: true },
  totais: { type: Object, required: true },
  formatarMoeda: { type: Function, required: true },
});

const produtoIdSelecionado = defineModel("produtoIdSelecionado", { required: true });
const quantidade = defineModel("quantidade", { required: true });

const emit = defineEmits(["adicionar", "remover"]);
</script>

<template>
  <div class="mt-4">
    <h6 class="fw-semibold mb-3">
      <i class="bi bi-box-seam me-2 text-primary"></i>
      Itens da Nota
    </h6>

    <div class="row g-2 mb-3">
      <div class="col-12 col-md-7">
        <select v-model="produtoIdSelecionado" class="form-select">
          <option value="">Selecione um produto...</option>
          <option v-for="p in produtos" :key="p.id" :value="String(p.id)">
            {{ p.sku ? `[${p.sku}] ` : "" }}{{ p.descricao }} — NCM {{ p.ncm || "N/A" }} — CFOP {{ p.cfop_padrao || "5102" }} ({{ formatarMoeda(p.preco_venda) }})
          </option>
        </select>
      </div>

      <div class="col-6 col-md-2">
        <input
          v-model.number="quantidade"
          type="number"
          min="0.01"
          step="any"
          class="form-control"
          placeholder="Qtd"
        />
      </div>

      <div class="col-6 col-md-3 d-grid">
        <button type="button" class="btn btn-outline-primary" @click="emit('adicionar')">
          <i class="bi bi-plus-lg me-1"></i>
          Adicionar
        </button>
      </div>
    </div>

    <div class="table-responsive mb-3">
      <table class="table table-hover align-middle small mb-0">
        <thead class="table-light">
          <tr>
            <th>Produto</th>
            <th>NCM / CFOP</th>
            <th class="text-end">Qtd</th>
            <th class="text-end">Total</th>
            <th class="text-end">Ação</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!itens.length">
            <td colspan="5" class="text-center text-muted py-3">
              Nenhum item adicionado na nota.
            </td>
          </tr>
          <tr v-for="item in itens" :key="item.uid">
            <td class="fw-medium">{{ item.descricao }}</td>
            <td class="text-muted">{{ item.ncm }} / {{ item.cfop }}</td>
            <td class="text-end">{{ item.quantidade }}</td>
            <td class="text-end fw-semibold">{{ formatarMoeda(item.valor_total) }}</td>
            <td class="text-end">
              <button
                type="button"
                class="btn btn-outline-danger btn-sm"
                title="Remover item"
                @click="emit('remover', item.uid)"
              >
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 bg-light border rounded p-3">
      <div class="small">
        <div>
          ICMS Estimado: <strong>{{ formatarMoeda(totais.valorIcms) }}</strong>
        </div>
        <div>
          Total Produtos: <strong>{{ formatarMoeda(totais.valorProdutos) }}</strong>
        </div>
      </div>

      <div class="text-sm-end">
        <div class="small text-muted">Valor Total da NF-e</div>
        <div class="fs-5 fw-bold text-primary">{{ formatarMoeda(totais.valorTotal) }}</div>
      </div>
    </div>
  </div>
</template>