<script setup>
import { ref, onMounted } from "vue";
import { useRagDocumentos } from "../composable/useRagDocumentos.js";

const MAX_MB = 15;

const props = defineProps({
  tenantId: { type: String, default: "1" },
});

const {
  documentos,
  carregando,
  enviando,
  progresso,
  erro,
  aviso,
  podeGerir,
  carregar,
  enviarPdf,
  alternarAtivo,
  excluir,
} = useRagDocumentos(props.tenantId);

const inputPdfRef = ref(null);
const arquivoSelecionado = ref(null);
const titulo = ref("");
const assunto = ref("");
const arrastando = ref(false);
const docParaExcluir = ref(null);
const erroLocal = ref("");

function abrirSeletorPdf() {
  if (!podeGerir.value || enviando.value) return;
  inputPdfRef.value?.click();
}

function validarESelecionarArquivo(file) {
  erroLocal.value = "";
  if (!file) return;

  const isPdf =
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    erroLocal.value = "Apenas arquivos .pdf são permitidos.";
    arquivoSelecionado.value = null;
    return;
  }

  if (file.size > MAX_MB * 1024 * 1024) {
    erroLocal.value = `O arquivo excede o limite de ${MAX_MB} MB.`;
    arquivoSelecionado.value = null;
    return;
  }

  arquivoSelecionado.value = file;
}

function aoSelecionarArquivo(event) {
  const file = event.target?.files?.[0] || null;
  validarESelecionarArquivo(file);
  if (event.target) event.target.value = "";
}

function aoSoltar(event) {
  arrastando.value = false;
  const file = event.dataTransfer?.files?.[0] || null;
  validarESelecionarArquivo(file);
}

function removerArquivoSelecionado() {
  arquivoSelecionado.value = null;
  erroLocal.value = "";
  if (inputPdfRef.value) inputPdfRef.value.value = "";
}

async function submeterUpload() {
  erroLocal.value = "";
  if (!arquivoSelecionado.value) {
    erroLocal.value = "Selecione um arquivo PDF antes de enviar.";
    return;
  }

  await enviarPdf({
    file: arquivoSelecionado.value,
    titulo: titulo.value,
    assunto: assunto.value,
  });

  if (!erro.value) {
    removerArquivoSelecionado();
    titulo.value = "";
    assunto.value = "";
  }
}

async function confirmarExclusao() {
  if (!docParaExcluir.value) return;
  const id = docParaExcluir.value.id;
  docParaExcluir.value = null;
  await excluir(id);
}

function badgeStatus(status) {
  if (status === "indexado") return "text-bg-success";
  if (status === "erro") return "text-bg-danger";
  return "text-bg-warning";
}

onMounted(carregar);
</script>

<template>
  <section class="container-fluid py-3">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div>
        <h4 class="mb-0">
          <i class="bi bi-file-earmark-pdf me-2 text-danger"></i>
          Base Documental RAG (PDF)
        </h4>
        <small class="text-muted">
          Gerencie documentos indexados para o Assistente de IA do tenant.
        </small>
      </div>
      <button
        type="button"
        class="btn btn-outline-secondary btn-sm"
        @click="carregar"
        :disabled="carregando"
      >
        <i class="bi bi-arrow-clockwise me-1"></i>Atualizar / Revalidar
      </button>
    </div>

    <div v-if="!podeGerir" class="alert alert-warning">
      <i class="bi bi-shield-lock me-2"></i>
      Seu perfil não tem permissão para enviar, ativar ou excluir documentos da base RAG.
    </div>

    <div v-if="erroLocal || erro" class="alert alert-danger py-2">
      {{ erroLocal || erro }}
    </div>
    <div v-if="aviso" class="alert alert-success py-2">{{ aviso }}</div>

    <!-- Upload -->
    <form v-if="podeGerir" class="card shadow-sm mb-4" @submit.prevent="submeterUpload">
      <div class="card-body">
        <input
          ref="inputPdfRef"
          type="file"
          accept=".pdf,application/pdf"
          class="d-none"
          @change="aoSelecionarArquivo"
        />

        <div
          class="border border-2 border-dashed rounded p-4 text-center mb-3"
          :class="arrastando ? 'border-primary bg-light' : 'border-secondary-subtle'"
          @dragover.prevent="arrastando = true"
          @dragleave.prevent="arrastando = false"
          @drop.prevent="aoSoltar"
        >
          <i class="bi bi-cloud-arrow-up fs-2 text-primary d-block mb-2"></i>
          <div class="fw-semibold">
            {{
              arquivoSelecionado
                ? arquivoSelecionado.name
                : "Arraste um PDF aqui ou selecione no computador"
            }}
          </div>
          <div v-if="arquivoSelecionado" class="small text-muted mt-1">
            {{ (arquivoSelecionado.size / 1024 / 1024).toFixed(2) }} MB
          </div>

          <div class="d-flex justify-content-center gap-2 mt-2">
            <button
              type="button"
              class="btn btn-outline-primary btn-sm"
              :disabled="enviando"
              @click="abrirSeletorPdf"
            >
              <i class="bi bi-folder2-open me-1"></i>Escolher PDF
            </button>

            <button
              v-if="arquivoSelecionado"
              type="button"
              class="btn btn-outline-secondary btn-sm"
              :disabled="enviando"
              @click="removerArquivoSelecionado"
            >
              <i class="bi bi-x-lg me-1"></i>Limpar
            </button>
          </div>
        </div>

        <div class="row g-3">
          <div class="col-12 col-md-5">
            <label class="form-label">Título (opcional)</label>
            <input
              v-model="titulo"
              type="text"
              class="form-control"
              placeholder="Ex: Manual Fiscal 2026"
            />
          </div>
          <div class="col-12 col-md-5">
            <label class="form-label">Assunto (opcional)</label>
            <input
              v-model="assunto"
              type="text"
              class="form-control"
              placeholder="Ex: NF-e / Tributação"
            />
          </div>
          <div class="col-12 col-md-2 d-flex align-items-end">
            <button
              type="submit"
              class="btn btn-primary w-100"
              :disabled="enviando || !arquivoSelecionado"
            >
              <i class="bi bi-upload me-1"></i>{{ enviando ? "Enviando..." : "Enviar" }}
            </button>
          </div>
        </div>

        <div v-if="enviando" class="progress mt-3" style="height: 18px;">
          <div
            class="progress-bar progress-bar-striped progress-bar-animated"
            :style="{ width: `${progresso}%` }"
          >
            {{ progresso }}%
          </div>
        </div>
      </div>
    </form>

    <!-- Tabela -->
    <div class="card shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Documento</th>
              <th>Assunto</th>
              <th>Status</th>
              <th>Chunks</th>
              <th>Versão</th>
              <th>Atualizado</th>
              <th v-if="podeGerir" class="text-end">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="doc in documentos" :key="doc.id">
              <td>
                <div class="fw-semibold">{{ doc.titulo }}</div>
                <small class="text-muted">
                  {{ doc.nome_arquivo }} • <code>{{ doc.hash_sha256?.slice(0, 10) }}…</code>
                </small>
              </td>
              <td>{{ doc.assunto || "-" }}</td>
              <td>
                <span class="badge me-1" :class="badgeStatus(doc.status)">{{ doc.status }}</span>
                <span class="badge" :class="doc.ativo ? 'text-bg-dark' : 'text-bg-secondary'">
                  {{ doc.ativo ? "Ativo" : "Inativo" }}
                </span>
                <div v-if="doc.erro_detalhe" class="small text-danger mt-1">
                  {{ doc.erro_detalhe }}
                </div>
              </td>
              <td>{{ doc.chunks_count ?? 0 }}</td>
              <td>v{{ doc.versao ?? 1 }}</td>
              <td class="small text-muted">
                {{ doc.atualizado_em ? new Date(doc.atualizado_em).toLocaleString("pt-BR") : "-" }}
              </td>
              <td v-if="podeGerir" class="text-end">
                <div class="btn-group btn-group-sm">
                  <button
                    type="button"
                    class="btn btn-outline-warning"
                    :title="doc.ativo ? 'Desativar' : 'Ativar'"
                    @click="alternarAtivo(doc)"
                  >
                    <i :class="doc.ativo ? 'bi bi-pause-fill' : 'bi bi-play-fill'"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-danger"
                    title="Excluir"
                    @click="docParaExcluir = doc"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!documentos.length && !carregando">
              <td :colspan="podeGerir ? 7 : 6" class="text-center text-muted py-4">
                Nenhum documento PDF cadastrado.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal de confirmação -->
    <div
      v-if="docParaExcluir"
      class="modal fade show d-block"
      tabindex="-1"
      style="background: rgba(0, 0, 0, .45);"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Confirmar exclusão</h5>
            <button type="button" class="btn-close" @click="docParaExcluir = null"></button>
          </div>
          <div class="modal-body">
            Deseja remover <strong>{{ docParaExcluir.titulo }}</strong> e invalidar o cache no Agente de IA?
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="docParaExcluir = null">
              Cancelar
            </button>
            <button type="button" class="btn btn-danger" @click="confirmarExclusao">
              Excluir
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>