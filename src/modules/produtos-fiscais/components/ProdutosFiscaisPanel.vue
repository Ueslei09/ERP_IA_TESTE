<!-- src/modules/produtos-fiscais/components/ProdutosFiscaisPanel.vue -->
<template>
  <section class="container-fluid py-3 py-md-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="mb-1 fw-bold text-dark">
          <i class="bi bi-box-seam me-2 text-primary"></i>
          Produtos e Serviços (Vínculo Fiscal)
        </h4>
        <p class="text-muted small mb-0">
          Vincule NCM, CFOP e Regra de Tributação para preenchimento automático na emissão de notas.
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2 w-100 w-sm-auto justify-content-sm-end">
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm btn-voltar-home"
          @click="voltarParaHome"
        >
          <i class="bi bi-house-door me-1"></i>
          Voltar ao Home
        </button>

        <div class="input-group input-group-sm" style="max-width: 240px;">
          <span class="input-group-text bg-white">
            <i class="bi bi-search"></i>
          </span>
          <input
            v-model="busca"
            type="text"
            class="form-control"
            placeholder="SKU, descrição ou NCM..."
            @keyup.enter="carregarDados()"
          />
        </div>

        <button
          type="button"
          class="btn btn-outline-secondary btn-sm"
          :disabled="carregando"
          @click="carregarDados()"
        >
          <i class="bi bi-arrow-clockwise me-1"></i>
          Atualizar
        </button>
      </div>
    </div>

    <div v-if="erro" class="alert alert-danger alert-dismissible fade show" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ erro }}
      <button type="button" class="btn-close" @click="limparAvisos"></button>
    </div>

    <div v-if="mensagemSucesso" class="alert alert-success alert-dismissible fade show" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i>{{ mensagemSucesso }}
      <button type="button" class="btn-close" @click="limparAvisos"></button>
    </div>

    <div v-if="carregando" class="text-center py-5 text-muted">
      <div class="spinner-border spinner-border-sm me-2"></div>
      Carregando produtos e tabelas fiscais...
    </div>

    <div v-else class="row g-3">
      <!-- FORMULÁRIO PRODUTO -->
      <div class="col-12 col-lg-5">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-plus-circle me-1"></i>
            {{ formProduto.id ? "Editar Produto / Serviço" : "Novo Produto / Serviço" }}
          </div>
          <div class="card-body">
            <form @submit.prevent="salvarProduto">
              <div class="row g-2">
                <div class="col-12 col-sm-4">
                  <label class="form-label small fw-semibold">SKU</label>
                  <input
                    v-model="formProduto.sku"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="PRD-001"
                  />
                </div>
                <div class="col-12 col-sm-8">
                  <label class="form-label small fw-semibold">Descrição*</label>
                  <input
                    v-model="formProduto.descricao"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="Nome do produto ou serviço"
                    required
                  />
                </div>

                <div class="col-12 col-sm-6">
                  <label class="form-label small fw-semibold">NCM Cadastrado</label>
                  <select
                    v-model="formProduto.ncm_id"
                    class="form-select form-select-sm"
                    @change="aplicarNcmSelecionado(formProduto.ncm_id)"
                  >
                    <option :value="null">Selecione ou informe abaixo...</option>
                    <option v-for="n in ncmsDisponiveis" :key="n.id" :value="n.id">
                      {{ n.codigo }} - {{ n.descricao }}
                    </option>
                  </select>
                </div>

                <div class="col-12 col-sm-6">
                  <label class="form-label small fw-semibold">Código NCM (8 dígitos)</label>
                  <input
                    v-model="formProduto.ncm"
                    type="text"
                    maxlength="8"
                    class="form-control form-control-sm font-monospace"
                    placeholder="84713012"
                  />
                </div>

                <div class="col-12">
                  <label class="form-label small fw-semibold">Regra de Tributação</label>
                  <select
                    v-model="formProduto.regra_tributacao_id"
                    class="form-select form-select-sm"
                    @change="aplicarRegraSelecionada(formProduto.regra_tributacao_id)"
                  >
                    <option :value="null">Selecione uma regra (puxa CFOP e ICMS)...</option>
                    <option v-for="r in regrasDisponiveis" :key="r.id" :value="r.id">
                      {{ r.codigo }} - {{ r.nome }} (CFOP {{ r.cfop_padrao }})
                    </option>
                  </select>
                </div>

                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">CFOP Padrão</label>
                  <input
                    v-model="formProduto.cfop_padrao"
                    type="text"
                    maxlength="4"
                    class="form-control form-control-sm font-monospace"
                    placeholder="5102"
                  />
                </div>

                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">ICMS (%)</label>
                  <input
                    v-model.number="formProduto.aliquota_icms"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control form-control-sm"
                  />
                </div>

                <div class="col-12 col-sm-4">
                  <label class="form-label small fw-semibold">Origem</label>
                  <select
                    v-model.number="formProduto.origem_mercadoria"
                    class="form-select form-select-sm"
                  >
                    <option :value="0">0 - Nacional</option>
                    <option :value="1">1 - Estrangeira (Imp. direta)</option>
                    <option :value="2">2 - Estrangeira (Adq. mercado int.)</option>
                  </select>
                </div>

                <div class="col-12 col-sm-4">
                  <label class="form-label small fw-semibold">Preço Custo (R$)</label>
                  <input
                    v-model.number="formProduto.preco_custo"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control form-control-sm"
                  />
                </div>

                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">Preço Venda (R$)*</label>
                  <input
                    v-model.number="formProduto.preco_venda"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control form-control-sm"
                    required
                  />
                </div>

                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">Quantidade*</label>
                  <input
                    v-model.number="formProduto.quantidade"
                    type="number"
                    step="0.001"
                    min="0"
                    class="form-control form-control-sm"
                    placeholder="0"
                    required
                  />
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2 mt-3">
                <button
                  v-if="formProduto.id"
                  type="button"
                  class="btn btn-light btn-sm"
                  @click="resetFormProduto"
                >
                  Cancelar
                </button>
                <button type="submit" class="btn btn-primary btn-sm" :disabled="salvando">
                  <i class="bi bi-check2 me-1"></i>
                  {{ formProduto.id ? "Atualizar Produto" : "Salvar Produto" }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- TABELA PRODUTOS -->
      <div class="col-12 col-lg-7">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Produto / SKU</th>
                    <th style="width: 100px;">NCM</th>
                    <th style="width: 75px;">CFOP</th>
                    <th style="width: 85px;">Qtd</th>
                    <th style="width: 105px;">Venda</th>
                    <th style="width: 55px;"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!produtos.length">
                    <td colspan="6" class="text-center py-4 text-muted small">
                      Nenhum produto cadastrado para este tenant.
                    </td>
                  </tr>
                  <tr v-for="p in produtos" :key="p.id">
                    <td>
                      <div class="fw-semibold small">{{ p.descricao }}</div>
                      <div class="text-muted small font-monospace">{{ p.sku || "-" }}</div>
                    </td>
                    <td class="font-monospace small">{{ p.ncm || "-" }}</td>
                    <td class="font-monospace small">{{ p.cfop_padrao || "-" }}</td>
                    <td class="font-monospace small">{{ Number(p.quantidade ?? 0) }}</td>
                    <td class="small">R$ {{ Number(p.preco_venda || 0).toFixed(2) }}</td>
                    <td class="text-end">
                      <button
                        type="button"
                        class="btn btn-outline-primary btn-sm py-0 px-2"
                        @click="editarProduto(p)"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from "vue-router";
import { useProdutosFiscais } from "../composables/useProdutosFiscais.js";

const router = useRouter();

function voltarParaHome() {
  router.push("/home");
}

const {
  busca,
  carregando,
  salvando,
  erro,
  mensagemSucesso,
  produtos,
  ncmsDisponiveis,
  regrasDisponiveis,
  formProduto,
  limparAvisos,
  carregarDados,
  resetFormProduto,
  aplicarNcmSelecionado,
  aplicarRegraSelecionada,
  editarProduto,
  salvarProduto,
} = useProdutosFiscais();
</script>

<style scoped>
.btn-voltar-home:hover,
.btn-voltar-home:focus-visible {
  background-color: #0a0a0a;
  color: #f6f7f8;
  border-color: #0c0c0c;
}
</style>