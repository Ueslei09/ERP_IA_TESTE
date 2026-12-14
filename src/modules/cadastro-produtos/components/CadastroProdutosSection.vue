<template>
  <section class="container-fluid py-3 py-md-4" aria-label="Cadastro e Relatório de Estoque de Produtos">
    <!-- Cabeçalho e Ações -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
      <div>
        <h4 class="mb-1 fw-bold text-dark">
          <i class="bi bi-box-seam-fill text-primary me-2" aria-hidden="true"></i>
          Cadastro de Produtos e Relatório de Estoque
        </h4>
        <p class="text-muted small mb-0">
          Gerencie itens, tributação (NCM, CFOP, ICMS) e saldo de estoque para relatórios do ERP.
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2 d-print-none">
        <button
          type="button"
          class="btn btn-outline-primary btn-sm"
          @click="voltarParaHome"
        >
          <i class="bi bi-house-door me-1" aria-hidden="true"></i>
          Voltar ao Home
        </button>

        <button
          type="button"
          class="btn btn-outline-secondary btn-sm"
          @click="carregarProdutos"
          :disabled="carregando"
        >
          <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>
          Atualizar
        </button>

        <button
          type="button"
          class="btn btn-outline-dark btn-sm"
          @click="imprimirRelatorioEstoque"
        >
          <i class="bi bi-printer me-1" aria-hidden="true"></i>
          Imprimir Relatório
        </button>
      </div>
    </div>

    <!-- Cards de Resumo para Relatório -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Itens Cadastrados</div>
            <div class="fs-4 fw-bold text-primary mt-1">{{ resumo.total_itens }}</div>
          </div>
        </div>
      </div>

      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Quantidade em Estoque</div>
            <div class="fs-4 fw-bold text-dark mt-1">
              {{ formatarQtd(resumo.quantidade_total) }}
            </div>
          </div>
        </div>
      </div>

      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Total em Custo</div>
            <div class="fs-5 fw-bold text-secondary mt-1">
              {{ formatarMoeda(resumo.valor_total_custo) }}
            </div>
          </div>
        </div>
      </div>

      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="text-muted small">Total em Venda</div>
            <div class="fs-5 fw-bold text-success mt-1">
              {{ formatarMoeda(resumo.valor_total_venda) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Alertas -->
    <div v-if="erro" class="alert alert-danger alert-dismissible fade show" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>
      {{ erro }}
      <button type="button" class="btn-close" aria-label="Fechar" @click="erro = ''"></button>
    </div>

    <div v-if="sucesso" class="alert alert-success alert-dismissible fade show" role="alert">
      <i class="bi bi-check-circle-fill me-2" aria-hidden="true"></i>
      {{ sucesso }}
      <button type="button" class="btn-close" aria-label="Fechar" @click="sucesso = ''"></button>
    </div>

    <!-- Formulário de Cadastro / Edição -->
    <div class="card border-0 shadow-sm mb-4 d-print-none">
      <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
        <span class="fw-semibold">
          <i class="bi bi-plus-circle me-2 text-primary" aria-hidden="true"></i>
          {{ form.id ? `Editando Produto #${form.id}` : "Novo Produto / Serviço" }}
        </span>

        <button
          v-if="form.id"
          type="button"
          class="btn btn-sm btn-outline-secondary"
          @click="resetarFormulario"
        >
          Cancelar edição
        </button>
      </div>

      <div class="card-body">
        <form @submit.prevent="salvarProduto">
          <div class="row g-3">
            <div class="col-12 col-sm-6 col-md-3">
              <label class="form-label small fw-semibold">SKU *</label>
              <input
                v-model="form.sku"
                type="text"
                class="form-control form-control-sm"
                placeholder="Ex.: pastilha-01"
                required
              />
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <label class="form-label small fw-semibold">Código de Barras</label>
              <input
                v-model="form.codigo_barras"
                type="text"
                class="form-control form-control-sm"
                placeholder="EAN / GTIN"
              />
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <label class="form-label small fw-semibold">Tipo Item</label>
              <select v-model="form.tipo_item" class="form-select form-select-sm">
                <option value="produto">produto</option>
                <option value="servico">servico</option>
              </select>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <label class="form-label small fw-semibold">Status</label>
              <select v-model="form.ativo" class="form-select form-select-sm">
                <option :value="true">Ativo (true)</option>
                <option :value="false">Inativo (false)</option>
              </select>
            </div>

            <div class="col-12 col-md-8">
              <label class="form-label small fw-semibold">Descrição *</label>
              <input
                v-model="form.descricao"
                type="text"
                class="form-control form-control-sm"
                placeholder="Ex.: Pastilha de freio do Celta 2011"
                required
              />
            </div>

            <div class="col-12 col-sm-6 col-md-4">
              <label class="form-label small fw-semibold">Quantidade</label>
              <input
                v-model.number="form.quantidade"
                type="number"
                step="0.001"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Preço Custo (R$)</label>
              <input
                v-model.number="form.preco_custo"
                type="number"
                step="0.01"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Preço Venda (R$)</label>
              <input
                v-model.number="form.preco_venda"
                type="number"
                step="0.01"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">NCM</label>
              <input
                v-model="form.ncm"
                type="text"
                maxlength="8"
                class="form-control form-control-sm"
                placeholder="87083019"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">CFOP Padrão</label>
              <input
                v-model="form.cfop_padrao"
                type="text"
                maxlength="6"
                class="form-control form-control-sm"
                placeholder="5102"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">Alíquota ICMS (%)</label>
              <input
                v-model.number="form.aliquota_icms"
                type="number"
                step="0.01"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">Origem</label>
              <input
                v-model.number="form.origem_mercadoria"
                type="number"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">Categoria ID</label>
              <input
                v-model="form.categoria_id"
                type="number"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">Unidade Medida ID</label>
              <input
                v-model="form.unidade_medida_id"
                type="number"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">NCM ID</label>
              <input
                v-model="form.ncm_id"
                type="number"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Regra Tributação ID</label>
              <input
                v-model="form.regra_tributacao_id"
                type="number"
                class="form-control form-control-sm"
              />
            </div>
          </div>

          <div class="mt-4 d-flex justify-content-end gap-2">
            <button
              type="button"
              class="btn btn-light border btn-sm"
              @click="resetarFormulario"
            >
              Limpar
            </button>
            <button
              type="submit"
              class="btn btn-primary btn-sm px-4"
              :disabled="salvando"
            >
              <span
                v-if="salvando"
                class="spinner-border spinner-border-sm me-1"
                role="status"
              ></span>
              <i v-else class="bi bi-check-lg me-1" aria-hidden="true"></i>
              {{ form.id ? "Salvar Alterações" : "Cadastrar Produto" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Filtros e Tabela Completa para Listagem e Relatório -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white py-3">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-5">
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-light">
                <i class="bi bi-search" aria-hidden="true"></i>
              </span>
              <input
                v-model="filtros.busca"
                type="search"
                class="form-control"
                placeholder="Buscar por SKU, descrição, NCM ou CFOP..."
                @input="carregarProdutos"
              />
            </div>
          </div>

          <div class="col-6 col-md-3">
            <select
              v-model="filtros.tipo_item"
              class="form-select form-select-sm"
              @change="carregarProdutos"
            >
              <option value="todos">Todos os tipos</option>
              <option value="produto">Somente produtos</option>
              <option value="servico">Somente serviços</option>
            </select>
          </div>

          <div class="col-6 col-md-4 text-md-end small text-muted">
            Exibindo <strong>{{ produtos.length }}</strong> registro(s)
          </div>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-striped table-hover align-middle mb-0 small">
          <thead class="table-light">
            <tr>
              <th>ID</th>
              <th>Tenant</th>
              <th>Cat. ID</th>
              <th>Unid. ID</th>
              <th>SKU</th>
              <th>Cód. Barras</th>
              <th>Descrição</th>
              <th>Tipo</th>
              <th>NCM</th>
              <th>CFOP</th>
              <th>Origem</th>
              <th class="text-end">Custo</th>
              <th class="text-end">Venda</th>
              <th class="text-end">ICMS %</th>
              <th>Criado em</th>
              <th>Atualizado em</th>
              <th>Ativo</th>
              <th>NCM ID</th>
              <th>Regra Trib. ID</th>
              <th class="text-end">Qtd.</th>
              <th class="text-center d-print-none">Ações</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="carregando">
              <td colspan="21" class="text-center py-4 text-muted">
                <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                Carregando produtos e estoque...
              </td>
            </tr>

            <tr v-else-if="produtos.length === 0">
              <td colspan="21" class="text-center py-4 text-muted">
                Nenhum produto encontrado para o filtro atual.
              </td>
            </tr>

            <tr v-for="item in produtos" :key="item.id">
              <td>{{ item.id }}</td>
              <td>{{ item.tenant_id }}</td>
              <td>{{ item.categoria_id ?? "-" }}</td>
              <td>{{ item.unidade_medida_id ?? "-" }}</td>
              <td class="fw-semibold text-nowrap">{{ item.sku }}</td>
              <td>{{ item.codigo_barras || "-" }}</td>
              <td class="text-nowrap">{{ item.descricao }}</td>
              <td>
                <span
                  class="badge"
                  :class="item.tipo_item === 'servico' ? 'bg-info text-dark' : 'bg-primary'"
                >
                  {{ item.tipo_item }}
                </span>
              </td>
              <td>{{ item.ncm || "-" }}</td>
              <td>{{ item.cfop_padrao || "-" }}</td>
              <td>{{ item.origem_mercadoria ?? 0 }}</td>
              <td class="text-end text-nowrap">{{ formatarMoeda(item.preco_custo) }}</td>
              <td class="text-end text-nowrap">{{ formatarMoeda(item.preco_venda) }}</td>
              <td class="text-end text-nowrap">{{ Number(item.aliquota_icms || 0).toFixed(2) }}%</td>
              <td class="text-nowrap">{{ formatarDataHora(item.criado_em) }}</td>
              <td class="text-nowrap">{{ formatarDataHora(item.atualizado_em) }}</td>
              <td>
                <span
                  class="badge"
                  :class="item.ativo ? 'bg-success' : 'bg-secondary'"
                >
                  {{ item.ativo ? "true" : "false" }}
                </span>
              </td>
              <td>{{ item.ncm_id ?? "-" }}</td>
              <td>{{ item.regra_tributacao_id ?? "-" }}</td>
              <td class="text-end fw-semibold text-nowrap">{{ formatarQtd(item.quantidade) }}</td>
              <td class="text-center text-nowrap d-print-none">
                <button
                  type="button"
                  class="btn btn-sm btn-outline-primary me-1"
                  title="Editar"
                  @click="preencherEdicao(item)"
                >
                  <i class="bi bi-pencil-square" aria-hidden="true"></i>
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-danger"
                  title="Excluir"
                  @click="excluirProduto(item.id)"
                >
                  <i class="bi bi-trash" aria-hidden="true"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted } from "vue";
import { useCadastroProdutos } from "../composables/useCadastroProdutos.js";

const {
  produtos,
  resumo,
  carregando,
  salvando,
  erro,
  sucesso,
  filtros,
  form,
  carregarProdutos,
  salvarProduto,
  excluirProduto,
  preencherEdicao,
  resetarFormulario,
  imprimirRelatorioEstoque,
  voltarParaHome,
} = useCadastroProdutos();

function formatarMoeda(valor) {
  const num = Number(valor || 0);
  return (Number.isFinite(num) ? num : 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarQtd(valor) {
  const num = Number(valor || 0);
  return (Number.isFinite(num) ? num : 0).toLocaleString("pt-BR", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
}

function formatarDataHora(dataStr) {
  if (!dataStr) return "-";
  const d = new Date(dataStr);
  if (Number.isNaN(d.getTime())) return String(dataStr);
  return d.toLocaleString("pt-BR");
}

onMounted(() => {
  carregarProdutos();
});
</script>