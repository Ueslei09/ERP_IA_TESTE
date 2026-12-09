<script setup>
import { onMounted, watch } from "vue";
import { useContasReceber } from "../composables/useContasReceber.js";

const {
  titulosFiltrados,
  resumo,
  filtroStatus,
  filtroBusca,
  carregando,
  salvando,
  baixandoId,
  erro,
  sucesso,
  novoTitulo,
  obterNomeCliente,
  formatarMoeda,
  formatarData,
  voltarHome,
  carregarTitulos,
  criarTitulo,
  baixarTitulo,
} = useContasReceber();

watch(filtroStatus, () => {
  carregarTitulos();
});

onMounted(() => {
  carregarTitulos();
});
</script>

<template>
  <div style="padding: 24px; max-width: 1280px; margin: 0 auto; font-family: sans-serif;">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px;">
      <div>
        <h1 style="margin: 0; font-size: 24px;">Contas a Receber</h1>
        <p style="margin: 4px 0 0; color: #555;">
          Acompanhe parcelas geradas na emissão de NF-e e lançamentos manuais, com baixa financeira.
        </p>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
        <input
          v-model="filtroBusca"
          type="text"
          placeholder="Filtrar por cliente, documento ou status..."
          style="padding: 8px; min-width: 240px;"
        />

        <select v-model="filtroStatus" style="padding: 8px;">
          <option value="TODOS">Todos os status</option>
          <option value="PENDENTE">Pendentes</option>
          <option value="PARCIAL">Parciais</option>
          <option value="PAGO">Pagos</option>
        </select>

        <button type="button" @click="voltarHome">Voltar ao Home</button>
        <button type="button" :disabled="carregando" @click="carregarTitulos">
          {{ carregando ? "Atualizando..." : "Atualizar" }}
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

    <!-- Cards de Resumo -->
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px;">
      <div style="border: 1px solid #ddd; border-radius: 8px; padding: 14px;">
        <div style="font-size: 12px; color: #555;">Total Original</div>
        <div style="font-size: 20px; font-weight: bold;">{{ formatarMoeda(resumo.total_original) }}</div>
      </div>

      <div style="border: 1px solid #ddd; border-radius: 8px; padding: 14px;">
        <div style="font-size: 12px; color: #555;">Total Recebido</div>
        <div style="font-size: 20px; font-weight: bold; color: #03543f;">
          {{ formatarMoeda(resumo.total_recebido) }}
        </div>
      </div>

      <div style="border: 1px solid #ddd; border-radius: 8px; padding: 14px;">
        <div style="font-size: 12px; color: #555;">Saldo em Aberto</div>
        <div style="font-size: 20px; font-weight: bold; color: #9b1c1c;">
          {{ formatarMoeda(resumo.total_aberto) }}
        </div>
      </div>
    </div>

    <!-- Lançamento Manual Rápido -->
    <form
      style="display: grid; grid-template-columns: 1.4fr 140px 150px 100px auto; gap: 10px; border: 1px solid #ddd; border-radius: 8px; padding: 14px; margin-bottom: 20px; align-items: end;"
      @submit.prevent="criarTitulo"
    >
      <div>
        <label style="display: block; font-size: 12px; margin-bottom: 4px;">Documento / Referência</label>
        <input
          v-model="novoTitulo.documento_referencia"
          type="text"
          placeholder="Ex.: AVULSO-001 ou Chave NF-e"
          style="width: 100%; padding: 8px;"
        />
      </div>

      <div>
        <label style="display: block; font-size: 12px; margin-bottom: 4px;">Valor (R$)*</label>
        <input
          v-model="novoTitulo.valor_original"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          style="width: 100%; padding: 8px;"
        />
      </div>

      <div>
        <label style="display: block; font-size: 12px; margin-bottom: 4px;">Vencimento</label>
        <input
          v-model="novoTitulo.data_vencimento"
          type="date"
          style="width: 100%; padding: 8px;"
        />
      </div>

      <div>
        <label style="display: block; font-size: 12px; margin-bottom: 4px;">Parcelas</label>
        <input
          v-model.number="novoTitulo.total_parcelas"
          type="number"
          min="1"
          style="width: 100%; padding: 8px;"
        />
      </div>

      <button type="submit" :disabled="salvando" style="padding: 9px 14px; font-weight: bold;">
        {{ salvando ? "Salvando..." : "+ Lançar" }}
      </button>
    </form>

    <!-- Tabela de Títulos -->
    <div style="border: 1px solid #ddd; border-radius: 8px; padding: 16px; overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 1px solid #ddd; text-align: left;">
            <th style="padding: 8px;">Documento</th>
            <th style="padding: 8px;">Cliente</th>
            <th style="padding: 8px;">Parcela</th>
            <th style="padding: 8px;">Emissão</th>
            <th style="padding: 8px;">Vencimento</th>
            <th style="padding: 8px;">Valor Original</th>
            <th style="padding: 8px;">Recebido</th>
            <th style="padding: 8px;">Status</th>
            <th style="padding: 8px;">Ação</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!titulosFiltrados.length">
            <td colspan="9" style="padding: 16px; text-align: center; color: #777;">
              Nenhum título encontrado para o filtro selecionado.
            </td>
          </tr>
          <tr v-for="t in titulosFiltrados" :key="t.id" style="border-bottom: 1px solid #f0f0f0;">
            <td style="padding: 8px; word-break: break-all;">
              {{ t.documento_referencia || `ID #${t.id}` }}
            </td>
            <td style="padding: 8px;">
              {{ obterNomeCliente(t) }}
            </td>
            <td style="padding: 8px;">
              {{ t.numero_parcela || 1 }}/{{ t.total_parcelas || 1 }}
            </td>
            <td style="padding: 8px;">{{ formatarData(t.data_emissao) }}</td>
            <td style="padding: 8px;">{{ formatarData(t.data_vencimento) }}</td>
            <td style="padding: 8px;">{{ formatarMoeda(t.valor_original) }}</td>
            <td style="padding: 8px;">{{ formatarMoeda(t.valor_recebido) }}</td>
            <td style="padding: 8px;"><strong>{{ t.status }}</strong></td>
            <td style="padding: 8px;">
              <button
                v-if="t.status !== 'PAGO'"
                type="button"
                :disabled="baixandoId === t.id"
                @click="baixarTitulo(t)"
              >
                {{ baixandoId === t.id ? "Baixando..." : "Baixar" }}
              </button>
              <span v-else style="color: #03543f;">Liquidado</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>