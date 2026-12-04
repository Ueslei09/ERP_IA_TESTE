<!-- src/modules/emissor-fiscal/components/EmissorNfePanel.vue -->
<script setup>
import { onMounted } from "vue";
import { useEmissorNfe } from "../composables/useEmissorNfe.js";
import EmissorNfeForm from "./EmissorNfeForm.vue";
import EmissorNfeItens from "./EmissorNfeItens.vue";
import EmissorNfeHistorico from "./EmissorNfeHistorico.vue";
import EmissorNfeDetalhes from "./EmissorNfeDetalhes.vue";

const {
  produtos,
  notas,
  notaSelecionada,
  itensNota,
  form,
  clientesEncontrados,
  buscandoClientes,
  formasPagamento,
  produtoIdSelecionado,
  quantidade,
  carregando,
  emitindo,
  erro,
  sucesso,
  totais,
  formatarMoeda,
  voltarHome,
  buscarClientes,
  selecionarCliente,
  carregarDados,
  adicionarProduto,
  removerItem,
  selecionarNota,
  emitirNota,
} = useEmissorNfe();

onMounted(() => {
  carregarDados();
});
</script>

<template>
  <div style="padding: 24px; max-width: 1280px; margin: 0 auto; font-family: sans-serif;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <div>
        <h1 style="margin: 0; font-size: 24px;">Emissor de NF-e (Simulação / Homologação)</h1>
        <p style="margin: 4px 0 0; color: #555;">
          Emita notas fiscais de teste a usar produtos, NCM, CFOP e regras tributárias registadas.
        </p>
      </div>

      <div style="display: flex; gap: 8px;">
        <button type="button" @click="voltarHome">Voltar ao Home</button>
        <button type="button" :disabled="carregando" @click="carregarDados">
          {{ carregando ? "A atualizar..." : "Atualizar" }}
        </button>
      </div>
    </div>

    <div
      v-if="erro"
      style="padding: 12px; margin-bottom: 16px; background: #fde8e8; color: #9b1c1c; border-radius: 6px;"
    >
      {{ erro }}
    </div>

    <div
      v-if="sucesso"
      style="padding: 12px; margin-bottom: 16px; background: #def7ec; color: #03543f; border-radius: 6px;"
    >
      {{ sucesso }}
    </div>

    <div style="display: grid; grid-template-columns: 1.15fr 1fr; gap: 20px; align-items: start;">
      <form
        style="border: 1px solid #ddd; border-radius: 8px; padding: 16px;"
        @submit.prevent="emitirNota"
      >
        <EmissorNfeForm
          v-model:form="form"
          :clientes="clientesEncontrados"
          :buscando-clientes="buscandoClientes"
          :formas-pagamento="formasPagamento"
          @buscar-cliente="buscarClientes"
          @selecionar-cliente="selecionarCliente"
        />

        <hr style="border: 0; border-top: 1px solid #eee; margin: 16px 0;" />

        <EmissorNfeItens
          v-model:produtoIdSelecionado="produtoIdSelecionado"
          v-model:quantidade="quantidade"
          :produtos="produtos"
          :itens="itensNota"
          :totais="totais"
          :formatar-moeda="formatarMoeda"
          @adicionar="adicionarProduto"
          @remover="removerItem"
        />

        <button
          type="submit"
          :disabled="emitindo"
          style="width: 100%; padding: 12px; font-weight: bold; cursor: pointer; margin-top: 16px;"
        >
          {{ emitindo ? "A emitir NF-e..." : "Emitir NF-e (Simulação / Homologação)" }}
        </button>
      </form>

      <div style="display: flex; flex-direction: column; gap: 16px;">
        <EmissorNfeHistorico
          :notas="notas"
          :nota-selecionada="notaSelecionada"
          :formatar-moeda="formatarMoeda"
          @selecionar="selecionarNota"
        />

        <EmissorNfeDetalhes :nota="notaSelecionada" />
      </div>
    </div>
  </div>
</template>