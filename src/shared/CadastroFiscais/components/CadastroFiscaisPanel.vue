<!-- src/modules/fiscal/components/CadastrosFiscaisPanel.vue -->
<template>
  <section class="container-fluid py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="mb-1 fw-bold text-dark">
          <i class="bi bi-receipt-cutoff me-2 text-primary"></i>
          Cadastros Base Fiscais
        </h4>
        <p class="text-muted small mb-0">
          Gerencie NCM (com importação em lote), CFOP, Regras de Tributação e Emitente/Homologação ACBr.
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm btn-voltar-home"
          @click="voltarParaHome"
        >
          <i class="bi bi-house-door me-1"></i>
          Voltar ao Home
        </button>

        <div class="input-group input-group-sm" style="width: 240px;">
          <span class="input-group-text bg-white">
            <i class="bi bi-search"></i>
          </span>
          <input
            v-model="busca"
            type="text"
            class="form-control"
            placeholder="Buscar código ou descrição..."
            @keyup.enter="carregarTudo()"
          />
        </div>

        <button
          class="btn btn-outline-secondary btn-sm"
          :disabled="carregando"
          @click="carregarTudo()"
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

    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <button
          class="nav-link"
          :class="{ active: abaAtiva === 'ncm' }"
          @click="abaAtiva = 'ncm'"
        >
          <i class="bi bi-upc me-1"></i> NCM ({{ ncms.length }})
        </button>
      </li>
      <li class="nav-item">
        <button
          class="nav-link"
          :class="{ active: abaAtiva === 'cfop' }"
          @click="abaAtiva = 'cfop'"
        >
          <i class="bi bi-signpost-split me-1"></i> CFOP ({{ cfops.length }})
        </button>
      </li>
      <li class="nav-item">
        <button
          class="nav-link"
          :class="{ active: abaAtiva === 'tributacoes' }"
          @click="abaAtiva = 'tributacoes'"
        >
          <i class="bi bi-sliders2 me-1"></i> Tributações ({{ tributacoes.length }})
        </button>
      </li>
      <li class="nav-item">
        <button
          class="nav-link"
          :class="{ active: abaAtiva === 'emitente' }"
          @click="abaAtiva = 'emitente'"
        >
          <i class="bi bi-building-check me-1"></i> Emitente / ACBr
        </button>
      </li>
    </ul>

    <div v-if="carregando" class="text-center py-5 text-muted">
      <div class="spinner-border spinner-border-sm me-2"></div>
      Carregando dados fiscais...
    </div>

    <!-- ABA 1: NCM + IMPORTADOR -->
    <div v-else-if="abaAtiva === 'ncm'" class="row g-3">
      <div class="col-12 col-lg-5">
        <div class="card border-0 shadow-sm mb-3">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-plus-circle me-1"></i>
            {{ formNcm.id ? 'Editar NCM' : 'Novo NCM' }}
          </div>
          <div class="card-body">
            <form @submit.prevent="salvarNcm">
              <div class="row g-2">
                <div class="col-12 col-sm-5">
                  <label class="form-label small fw-semibold">Código (8 dígitos)*</label>
                  <input
                    v-model="formNcm.codigo"
                    type="text"
                    maxlength="8"
                    class="form-control form-control-sm"
                    placeholder="84713012"
                    required
                  />
                </div>
                <div class="col-12 col-sm-3">
                  <label class="form-label small fw-semibold">Unidade</label>
                  <input
                    v-model="formNcm.unidade_tributavel"
                    type="text"
                    maxlength="10"
                    class="form-control form-control-sm text-uppercase"
                    placeholder="UN"
                  />
                </div>
                <div class="col-12 col-sm-4">
                  <label class="form-label small fw-semibold">IPI Padrão (%)</label>
                  <input
                    v-model.number="formNcm.aliquota_ipi_padrao"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Descrição*</label>
                  <textarea
                    v-model="formNcm.descricao"
                    rows="2"
                    class="form-control form-control-sm"
                    placeholder="Descrição oficial do NCM"
                    required
                  ></textarea>
                </div>
              </div>
              <div class="d-flex justify-content-end gap-2 mt-3">
                <button
                  v-if="formNcm.id"
                  type="button"
                  class="btn btn-light btn-sm"
                  @click="resetFormNcm"
                >
                  Cancelar
                </button>
                <button type="submit" class="btn btn-primary btn-sm" :disabled="salvando">
                  <i class="bi bi-check2 me-1"></i> Salvar NCM
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-upload me-1"></i> Importar Tabela NCM (Arquivo / CSV / Linhas / JSON)
          </div>
          <div class="card-body">
            <div class="mb-2">
              <label class="form-label small fw-semibold mb-1">
                Selecionar arquivo (.json, .csv, .txt)
              </label>
              <input
                type="file"
                accept=".json,.csv,.txt"
                class="form-control form-control-sm"
                :disabled="salvando"
                @change="onArquivoNcmChange"
              />
            </div>

            <p class="small text-muted mb-2">
              Ou cole linhas no formato <code>CODIGO;DESCRICAO;UN</code> ou JSON <code>[{"codigo":"...","descricao":"..."}]</code> / <code>{"Nomenclaturas":[...]}</code>.
            </p>
            <textarea
              v-model="textoImportacaoNcm"
              rows="4"
              class="form-control form-control-sm font-monospace mb-2"
              placeholder="84713012;Computadores portateis;UN
49019900;Outros livros e impressos;UN"
            ></textarea>

            <div v-if="salvando" class="progress mb-2" style="height: 18px;">
              <div
                class="progress-bar progress-bar-striped progress-bar-animated bg-success"
                :style="{ width: (progressoImportacao ?? 0) + '%' }"
              >
                {{ progressoImportacao ?? 0 }}%
              </div>
            </div>

            <div class="d-flex justify-content-between align-items-center">
              <div class="form-check form-switch">
                <input
                  id="ncmGlobalSwitch"
                  v-model="importarNcmGlobal"
                  class="form-check-input"
                  type="checkbox"
                />
                <label class="form-check-label small" for="ncmGlobalSwitch">
                  Tabela global compartilhada
                </label>
              </div>
              <button
                type="button"
                class="btn btn-success btn-sm"
                :disabled="salvando || !textoImportacaoNcm.trim()"
                @click="importarNcm"
              >
                <i class="bi bi-cloud-upload me-1"></i> Importar Lote
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-7">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th style="width: 110px;">Código</th>
                    <th>Descrição</th>
                    <th style="width: 70px;">Un.</th>
                    <th style="width: 80px;">IPI %</th>
                    <th style="width: 70px;"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!ncms.length">
                    <td colspan="5" class="text-center py-4 text-muted small">
                      Nenhum NCM cadastrado.
                    </td>
                  </tr>
                  <tr v-for="item in ncms" :key="item.id">
                    <td class="font-monospace fw-semibold">{{ item.codigo }}</td>
                    <td class="small">{{ item.descricao }}</td>
                    <td class="small">{{ item.unidade_tributavel || 'UN' }}</td>
                    <td class="small">{{ Number(item.aliquota_ipi_padrao || 0).toFixed(2) }}</td>
                    <td class="text-end">
                      <button
                        class="btn btn-outline-primary btn-sm py-0 px-2"
                        @click="editarNcm(item)"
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

    <!-- ABA 2: CFOP -->
    <div v-else-if="abaAtiva === 'cfop'" class="row g-3">
      <div class="col-12 col-lg-4">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-plus-circle me-1"></i>
            {{ formCfop.id ? 'Editar CFOP' : 'Novo CFOP' }}
          </div>
          <div class="card-body">
            <form @submit.prevent="salvarCfop">
              <div class="mb-2">
                <label class="form-label small fw-semibold">Código (4 dígitos)*</label>
                <input
                  v-model="formCfop.codigo"
                  type="text"
                  maxlength="4"
                  class="form-control form-control-sm"
                  placeholder="5102"
                  required
                />
              </div>
              <div class="mb-2">
                <label class="form-label small fw-semibold">Aplicação</label>
                <select v-model="formCfop.aplicacao" class="form-select form-select-sm">
                  <option value="SAIDA">SAIDA</option>
                  <option value="ENTRADA">ENTRADA</option>
                </select>
              </div>
              <div class="mb-2">
                <label class="form-label small fw-semibold">Tipo de Operação</label>
                <select v-model="formCfop.tipo_operacao" class="form-select form-select-sm">
                  <option value="INTERNA">INTERNA</option>
                  <option value="INTERESTADUAL">INTERESTADUAL</option>
                  <option value="EXTERIOR">EXTERIOR</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Descrição*</label>
                <textarea
                  v-model="formCfop.descricao"
                  rows="2"
                  class="form-control form-control-sm"
                  required
                ></textarea>
              </div>
              <div class="form-check small mb-1">
                <input
                  id="cfopFin"
                  v-model="formCfop.gera_financeiro"
                  type="checkbox"
                  class="form-check-input"
                />
                <label class="form-check-label" for="cfopFin">Gera financeiro (Contas a Receber/Pagar)</label>
              </div>
              <div class="form-check small mb-3">
                <input
                  id="cfopEst"
                  v-model="formCfop.movimenta_estoque"
                  type="checkbox"
                  class="form-check-input"
                />
                <label class="form-check-label" for="cfopEst">Movimenta estoque</label>
              </div>
              <div class="d-flex justify-content-end gap-2">
                <button
                  v-if="formCfop.id"
                  type="button"
                  class="btn btn-light btn-sm"
                  @click="resetFormCfop"
                >
                  Cancelar
                </button>
                <button type="submit" class="btn btn-primary btn-sm" :disabled="salvando">
                  Salvar CFOP
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-8">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th style="width: 85px;">Código</th>
                    <th>Descrição</th>
                    <th style="width: 95px;">Aplicação</th>
                    <th style="width: 120px;">Operação</th>
                    <th style="width: 70px;"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!cfops.length">
                    <td colspan="5" class="text-center py-4 text-muted small">
                      Nenhum CFOP cadastrado.
                    </td>
                  </tr>
                  <tr v-for="item in cfops" :key="item.id">
                    <td class="font-monospace fw-semibold">{{ item.codigo }}</td>
                    <td class="small">{{ item.descricao }}</td>
                    <td><span class="badge bg-secondary-subtle text-dark">{{ item.aplicacao }}</span></td>
                    <td class="small">{{ item.tipo_operacao }}</td>
                    <td class="text-end">
                      <button
                        class="btn btn-outline-primary btn-sm py-0 px-2"
                        @click="editarCfop(item)"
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

    <!-- ABA 3: REGRAS DE TRIBUTAÇÃO -->
    <div v-else-if="abaAtiva === 'tributacoes'" class="row g-3">
      <div class="col-12 col-lg-5">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-plus-circle me-1"></i>
            {{ formTrib.id ? 'Editar Regra de Tributação' : 'Nova Regra de Tributação' }}
          </div>
          <div class="card-body">
            <form @submit.prevent="salvarTributacao">
              <div class="row g-2">
                <div class="col-12 col-sm-5">
                  <label class="form-label small fw-semibold">Código*</label>
                  <input
                    v-model="formTrib.codigo"
                    type="text"
                    class="form-control form-control-sm text-uppercase"
                    placeholder="SIMPLES_102"
                    required
                  />
                </div>
                <div class="col-12 col-sm-7">
                  <label class="form-label small fw-semibold">Nome*</label>
                  <input
                    v-model="formTrib.nome"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="Venda Simples Nacional"
                    required
                  />
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">CFOP Padrão*</label>
                  <input
                    v-model="formTrib.cfop_padrao"
                    type="text"
                    maxlength="4"
                    class="form-control form-control-sm"
                    required
                  />
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">CSOSN</label>
                  <input
                    v-model="formTrib.csosn"
                    type="text"
                    maxlength="4"
                    class="form-control form-control-sm"
                    placeholder="102"
                  />
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">CST ICMS</label>
                  <input
                    v-model="formTrib.cst_icms"
                    type="text"
                    maxlength="4"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">ICMS (%)</label>
                  <input
                    v-model.number="formTrib.aliquota_icms"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">PIS (%)</label>
                  <input
                    v-model.number="formTrib.aliquota_pis"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">COFINS (%)</label>
                  <input
                    v-model.number="formTrib.aliquota_cofins"
                    type="number"
                    step="0.01"
                    min="0"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-12">
                  <div class="form-check small mt-1">
                    <input
                      id="tribDifal"
                      v-model="formTrib.calcula_difal"
                      type="checkbox"
                      class="form-check-input"
                    />
                    <label class="form-check-label" for="tribDifal">Calcular DIFAL em operações interestaduais</label>
                  </div>
                </div>
              </div>
              <div class="d-flex justify-content-end gap-2 mt-3">
                <button
                  v-if="formTrib.id"
                  type="button"
                  class="btn btn-light btn-sm"
                  @click="resetFormTrib"
                >
                  Cancelar
                </button>
                <button type="submit" class="btn btn-primary btn-sm" :disabled="salvando">
                  Salvar Regra
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-7">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Código / Nome</th>
                    <th>CFOP</th>
                    <th>CSOSN/CST</th>
                    <th>ICMS %</th>
                    <th style="width: 70px;"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!tributacoes.length">
                    <td colspan="5" class="text-center py-4 text-muted small">
                      Nenhuma regra de tributação cadastrada.
                    </td>
                  </tr>
                  <tr v-for="item in tributacoes" :key="item.id">
                    <td>
                      <div class="fw-semibold small">{{ item.codigo }}</div>
                      <div class="text-muted small">{{ item.nome }}</div>
                    </td>
                    <td class="font-monospace small">{{ item.cfop_padrao }}</td>
                    <td class="font-monospace small">{{ item.csosn || item.cst_icms || '-' }}</td>
                    <td class="small">{{ Number(item.aliquota_icms || 0).toFixed(2) }}%</td>
                    <td class="text-end">
                      <button
                        class="btn btn-outline-primary btn-sm py-0 px-2"
                        @click="editarTrib(item)"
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

    <!-- ABA 4: EMITENTE / ACBR -->
    <div v-else-if="abaAtiva === 'emitente'" class="row g-3">
      <div class="col-12 col-lg-8">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-building me-1"></i> Dados do Emitente e Modo de Homologação/ACBr
          </div>
          <div class="card-body">
            <form @submit.prevent="salvarEmitente">
              <div class="row g-2">
                <div class="col-12 col-sm-4">
                  <label class="form-label small fw-semibold">CNPJ (14 dígitos)*</label>
                  <input
                    v-model="formEmitente.cnpj"
                    type="text"
                    maxlength="14"
                    class="form-control form-control-sm"
                    placeholder="00000000000191"
                    required
                  />
                </div>
                <div class="col-12 col-sm-8">
                  <label class="form-label small fw-semibold">Razão Social*</label>
                  <input
                    v-model="formEmitente.razao_social"
                    type="text"
                    class="form-control form-control-sm"
                    required
                  />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label small fw-semibold">Nome Fantasia</label>
                  <input
                    v-model="formEmitente.nome_fantasia"
                    type="text"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label small fw-semibold">Inscrição Estadual</label>
                  <input
                    v-model="formEmitente.inscricao_estadual"
                    type="text"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-6 col-sm-2">
                  <label class="form-label small fw-semibold">UF*</label>
                  <input
                    v-model="formEmitente.uf"
                    type="text"
                    maxlength="2"
                    class="form-control form-control-sm text-uppercase"
                    required
                  />
                </div>
                <div class="col-6 col-sm-4">
                  <label class="form-label small fw-semibold">Município</label>
                  <input
                    v-model="formEmitente.municipio"
                    type="text"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small fw-semibold">Cód. IBGE Mun.</label>
                  <input
                    v-model="formEmitente.codigo_ibge_municipio"
                    type="text"
                    maxlength="7"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small fw-semibold">CRT</label>
                  <select v-model.number="formEmitente.crt" class="form-select form-select-sm">
                    <option :value="1">1 - Simples Nacional</option>
                    <option :value="2">2 - Simples Excesso</option>
                    <option :value="3">3 - Regime Normal</option>
                  </select>
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small fw-semibold">Série NF-e</label>
                  <input
                    v-model="formEmitente.serie_nfe"
                    type="text"
                    maxlength="6"
                    class="form-control form-control-sm"
                  />
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small fw-semibold">Ambiente</label>
                  <select v-model="formEmitente.ambiente" class="form-select form-select-sm">
                    <option value="HOMOLOGACAO">HOMOLOGACAO</option>
                    <option value="PRODUCAO">PRODUCAO</option>
                  </select>
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label small fw-semibold">Motor de Emissão (Adapter)</label>
                  <select v-model="formEmitente.modo_emissor" class="form-select form-select-sm">
                    <option value="SIMULACAO_HOMOLOGACAO">SIMULACAO_HOMOLOGACAO (Mock Realista)</option>
                    <option value="ACBRLIB_NFE">ACBRLIB_NFE (Microsserviço Node/Koffi)</option>
                  </select>
                </div>
              </div>
              <div class="d-flex justify-content-end mt-3">
                <button type="submit" class="btn btn-primary btn-sm" :disabled="salvando">
                  <i class="bi bi-check2 me-1"></i> Salvar Emitente
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from "vue-router";
import { useCadastrosFiscais } from "@/shared/CadastroFiscais/composables/useCadastroFiscais.js";

const router = useRouter();

function voltarParaHome() {
  router.push("/home");
}

const {
  abaAtiva,
  busca,
  textoImportacaoNcm,
  importarNcmGlobal,
  progressoImportacao,
  carregando,
  salvando,
  erro,
  mensagemSucesso,
  ncms,
  cfops,
  tributacoes,
  formNcm,
  formCfop,
  formTrib,
  formEmitente,
  limparAvisos,
  carregarTudo,
  resetFormNcm,
  editarNcm,
  salvarNcm,
  carregarArquivoNcm,
  importarNcm,
  resetFormCfop,
  editarCfop,
  salvarCfop,
  resetFormTrib,
  editarTrib,
  salvarTributacao,
  salvarEmitente,
} = useCadastrosFiscais();

async function onArquivoNcmChange(event) {
  const file = event.target?.files?.[0];
  if (!file) return;

  if (typeof carregarArquivoNcm === "function") {
    await carregarArquivoNcm(file);
  } else {
    textoImportacaoNcm.value = await file.text();
  }
}
</script>

<style scoped>
.btn-voltar-home:hover,
.btn-voltar-home:focus-visible {
  background-color: #0a0a0a;
  color: #f6f7f8;
  border-color: #0c0c0c;
}
</style>