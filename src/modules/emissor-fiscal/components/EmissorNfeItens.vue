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
  <div>
    <h3 style="margin-top: 0; font-size: 16px;">Itens da Nota</h3>

    <div style="display: grid; grid-template-columns: 1fr 90px auto; gap: 8px; margin-bottom: 12px;">
      <select v-model="produtoIdSelecionado" style="padding: 8px;">
        <option value="">Selecione um produto...</option>
        <option v-for="p in produtos" :key="p.id" :value="String(p.id)">
          {{ p.sku ? `[${p.sku}] ` : "" }}{{ p.descricao }} — NCM {{ p.ncm || "N/A" }} — CFOP {{ p.cfop_padrao || "5102" }} ({{ formatarMoeda(p.preco_venda) }})
        </option>
      </select>

      <input
        v-model.number="quantidade"
        type="number"
        min="0.01"
        step="any"
        style="padding: 8px;"
      />

      <button type="button" style="padding: 8px 12px;" @click="emit('adicionar')">
        + Adicionar
      </button>
    </div>

    <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px;">
      <thead>
        <tr style="border-bottom: 1px solid #ddd; text-align: left;">
          <th style="padding: 6px;">Produto</th>
          <th style="padding: 6px;">NCM / CFOP</th>
          <th style="padding: 6px;">Qtd</th>
          <th style="padding: 6px;">Total</th>
          <th style="padding: 6px;"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!itens.length">
          <td colspan="5" style="padding: 12px; text-align: center; color: #777;">
            Nenhum item adicionado na nota.
          </td>
        </tr>
        <tr v-for="item in itens" :key="item.uid" style="border-bottom: 1px solid #f0f0f0;">
          <td style="padding: 6px;">{{ item.descricao }}</td>
          <td style="padding: 6px;">{{ item.ncm }} / {{ item.cfop }}</td>
          <td style="padding: 6px;">{{ item.quantidade }}</td>
          <td style="padding: 6px;">{{ formatarMoeda(item.valor_total) }}</td>
          <td style="padding: 6px;">
            <button type="button" @click="emit('remover', item.uid)">Remover</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div
      style="display: flex; justify-content: space-between; background: #f9fafb; padding: 12px; border-radius: 6px;"
    >
      <div>
        <div>ICMS Estimado: <strong>{{ formatarMoeda(totais.valorIcms) }}</strong></div>
        <div>Total Produtos: <strong>{{ formatarMoeda(totais.valorProdutos) }}</strong></div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 12px; color: #555;">Valor Total da NF-e</div>
        <div style="font-size: 20px; font-weight: bold;">{{ formatarMoeda(totais.valorTotal) }}</div>
      </div>
    </div>
  </div>
</template>