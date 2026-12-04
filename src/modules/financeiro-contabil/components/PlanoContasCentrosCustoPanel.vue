<script setup>
import { onMounted } from "vue";
import { usePlanoContasCentrosCusto } from "../composables/usePlanoContasCentroCusto.js";

const {
  planosContas,
  centrosCusto,
  formPlano,
  formCentro,
  carregando,
  salvandoPlano,
  salvandoCentro,
  erro,
  sucesso,
  voltarHome,
  carregarDados,
  salvarPlanoConta,
  salvarCentroCusto,
} = usePlanoContasCentrosCusto();

onMounted(() => {
  carregarDados();
});
</script>

<template>
  <div style="padding: 24px; max-width: 1280px; margin: 0 auto; font-family: sans-serif;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <div>
        <h1 style="margin: 0; font-size: 24px;">Plano de Contas e Centros de Custo</h1>
        <p style="margin: 4px 0 0; color: #555;">
          Cadastre e consulte as contas contábeis/financeiras e os centros de custo em uma única tela.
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

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start;">
      <!-- Bloco Plano de Contas -->
      <section style="border: 1px solid #ddd; border-radius: 8px; padding: 16px;">
        <h2 style="margin-top: 0; font-size: 18px;">Plano de Contas</h2>

        <form @submit.prevent="salvarPlanoConta">
          <div style="display: grid; grid-template-columns: 140px 1fr; gap: 12px; margin-bottom: 12px;">
            <div>
              <label style="display: block; font-size: 13px; margin-bottom: 4px;">Código*</label>
              <input
                v-model="formPlano.codigo"
                type="text"
                placeholder="Ex.: 3.1.01"
                style="width: 100%; padding: 8px; box-sizing: border-box;"
              />
            </div>

            <div>
              <label style="display: block; font-size: 13px; margin-bottom: 4px;">Nome da Conta*</label>
              <input
                v-model="formPlano.nome"
                type="text"
                placeholder="Ex.: Receita de Vendas"
                style="width: 100%; padding: 8px; box-sizing: border-box;"
              />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
            <div>
              <label style="display: block; font-size: 13px; margin-bottom: 4px;">Natureza*</label>
              <select
                v-model="formPlano.natureza"
                style="width: 100%; padding: 8px; box-sizing: border-box;"
              >
                <option value="receita">receita</option>
                <option value="despesa">despesa</option>
                <option value="ativo">ativo</option>
                <option value="passivo">passivo</option>
              </select>
            </div>

            <div>
              <label style="display: block; font-size: 13px; margin-bottom: 4px;">Conta Pai (opcional)</label>
              <select
                v-model="formPlano.conta_pai_id"
                style="width: 100%; padding: 8px; box-sizing: border-box;"
              >
                <option value="">Nenhuma (conta raiz)</option>
                <option
                  v-for="conta in planosContas"
                  :key="conta.id"
                  :value="conta.id"
                >
                  {{ conta.codigo }} - {{ conta.nome }}
                </option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            :disabled="salvandoPlano"
            style="width: 100%; padding: 10px; font-weight: bold; cursor: pointer;"
          >
            {{ salvandoPlano ? "Salvando Plano de Contas..." : "Salvar Plano de Contas" }}
          </button>
        </form>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 16px 0;" />

        <h3 style="margin: 0 0 8px; font-size: 15px;">Contas Cadastradas ({{ planosContas.length }})</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid #ddd; text-align: left;">
              <th style="padding: 6px;">Código</th>
              <th style="padding: 6px;">Nome</th>
              <th style="padding: 6px;">Natureza</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!planosContas.length">
              <td colspan="3" style="padding: 10px; color: #666;">Nenhum plano de contas cadastrado.</td>
            </tr>
            <tr
              v-for="conta in planosContas"
              :key="conta.id"
              style="border-bottom: 1px solid #f0f0f0;"
            >
              <td style="padding: 6px;">{{ conta.codigo }}</td>
              <td style="padding: 6px;">{{ conta.nome }}</td>
              <td style="padding: 6px;">{{ conta.natureza }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- Bloco Centros de Custo -->
      <section style="border: 1px solid #ddd; border-radius: 8px; padding: 16px;">
        <h2 style="margin-top: 0; font-size: 18px;">Centros de Custo</h2>

        <form @submit.prevent="salvarCentroCusto">
          <div style="display: grid; grid-template-columns: 140px 1fr; gap: 12px; margin-bottom: 12px;">
            <div>
              <label style="display: block; font-size: 13px; margin-bottom: 4px;">Código*</label>
              <input
                v-model="formCentro.codigo"
                type="text"
                placeholder="Ex.: CC-01"
                style="width: 100%; padding: 8px; box-sizing: border-box;"
              />
            </div>

            <div>
              <label style="display: block; font-size: 13px; margin-bottom: 4px;">Nome do Centro de Custo*</label>
              <input
                v-model="formCentro.nome"
                type="text"
                placeholder="Ex.: Comercial / Vendas"
                style="width: 100%; padding: 8px; box-sizing: border-box;"
              />
            </div>
          </div>

          <button
            type="submit"
            :disabled="salvandoCentro"
            style="width: 100%; padding: 10px; font-weight: bold; cursor: pointer;"
          >
            {{ salvandoCentro ? "Salvando Centro de Custo..." : "Salvar Centro de Custo" }}
          </button>
        </form>

        <hr style="border: 0; border-top: 1px solid #eee; margin: 16px 0;" />

        <h3 style="margin: 0 0 8px; font-size: 15px;">Centros de Custo Cadastrados ({{ centrosCusto.length }})</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid #ddd; text-align: left;">
              <th style="padding: 6px;">Código</th>
              <th style="padding: 6px;">Nome</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!centrosCusto.length">
              <td colspan="2" style="padding: 10px; color: #666;">Nenhum centro de custo cadastrado.</td>
            </tr>
            <tr
              v-for="centro in centrosCusto"
              :key="centro.id"
              style="border-bottom: 1px solid #f0f0f0;"
            >
              <td style="padding: 6px;">{{ centro.codigo }}</td>
              <td style="padding: 6px;">{{ centro.nome }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>