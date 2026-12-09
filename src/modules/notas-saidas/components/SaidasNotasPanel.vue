<script setup>
import { onMounted } from "vue";
import { useSaidasNotas } from "../composables/useSaidasNotas.js";

const {
  registrosFiltrados,
  filtroTexto,
  totalGeral,
  carregando,
  erro,
  obterNomeCliente,
  formatarMoeda,
  formatarData,
  voltarHome,
  carregarSaidas,
} = useSaidasNotas();

function notaPai(row) {
  if (!row || typeof row !== "object") return null;
  if (Array.isArray(row.notas_fiscais_saida)) {
    return row.notas_fiscais_saida[0] || null;
  }
  if (row.notas_fiscais_saida && typeof row.notas_fiscais_saida === "object") {
    return row.notas_fiscais_saida;
  }
  return null;
}

onMounted(carregarSaidas);
</script>

<template>
  <div style="padding: 24px; max-width: 1280px; margin: 0 auto; font-family: sans-serif;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <div>
        <h1 style="margin: 0; font-size: 24px;">Saídas de Notas</h1>
        <p style="margin: 4px 0 0; color: #555;">
          Consulta dos registros de notas de saída gerados pela rotina de emissão (alimentando <code>contas_receber</code>).
        </p>
      </div>
      <div style="display: flex; gap: 8px;">
        <button type="button" @click="voltarHome">Voltar ao Home</button>
        <button type="button" :disabled="carregando" @click="carregarSaidas">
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
      style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px;"
    >
      <input
        v-model="filtroTexto"
        type="text"
        placeholder="Filtrar por cliente, nº da nota, produto, CFOP ou status..."
        style="flex: 1; max-width: 440px; padding: 8px;"
      />
      <div style="font-size: 14px;">
        Total listado: <strong>{{ formatarMoeda(totalGeral) }}</strong>
      </div>
    </div>

    <div style="border: 1px solid #ddd; border-radius: 8px; padding: 16px; overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 1px solid #ddd; text-align: left;">
            <th style="padding: 8px;">Nº Nota</th>
            <th style="padding: 8px;">Cliente</th>
            <th style="padding: 8px;">Emissão</th>
            <th style="padding: 8px;">Item</th>
            <th style="padding: 8px;">Descrição</th>
            <th style="padding: 8px;">NCM / CFOP</th>
            <th style="padding: 8px;">Qtd</th>
            <th style="padding: 8px;">Unitário</th>
            <th style="padding: 8px;">Total</th>
            <th style="padding: 8px;">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="carregando">
            <td colspan="10" style="padding: 16px; text-align: center; color: #777;">
              Carregando notas de saída...
            </td>
          </tr>
          <tr v-else-if="!registrosFiltrados.length">
            <td colspan="10" style="padding: 16px; text-align: center; color: #777;">
              Nenhuma nota de saída encontrada. Emita uma nota na rotina de emissão para registrar aqui.
            </td>
          </tr>
          <tr
            v-for="(row, idx) in registrosFiltrados"
            :key="row.id ?? `${row.nota_fiscal_saida_id ?? 'nota'}-${row.numero_item ?? idx}-${idx}`"
            style="border-bottom: 1px solid #f0f0f0;"
          >
            <td style="padding: 8px;">
              {{
                notaPai(row)?.numero_nota ??
                row.numero_nota ??
                (row.nota_fiscal_saida_id ? `#${row.nota_fiscal_saida_id}` : "-")
              }}
            </td>
            <td style="padding: 8px;">
              {{ obterNomeCliente(row) }}
            </td>
            <td style="padding: 8px;">
              {{ formatarData(notaPai(row)?.data_emissao ?? row.data_emissao ?? row.criado_em) }}
            </td>
            <td style="padding: 8px;">{{ row.numero_item ?? 1 }}</td>
            <td style="padding: 8px;">
              {{ row.descricao ?? notaPai(row)?.natureza_operacao ?? "-" }}
            </td>
            <td style="padding: 8px;">
              {{ row.ncm || "-" }} / {{ row.cfop || notaPai(row)?.cfop || "-" }}
            </td>
            <td style="padding: 8px;">{{ row.quantidade ?? 1 }}</td>
            <td style="padding: 8px;">
              {{ formatarMoeda(row.valor_unitario ?? notaPai(row)?.valor_total ?? row.valor_total ?? 0) }}
            </td>
            <td style="padding: 8px;">
              <strong>
                {{ formatarMoeda(row.valor_total_bruto ?? notaPai(row)?.valor_total ?? row.valor_total ?? 0) }}
              </strong>
            </td>
            <td style="padding: 8px;">
              {{ notaPai(row)?.status ?? row.status ?? "emitida" }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>