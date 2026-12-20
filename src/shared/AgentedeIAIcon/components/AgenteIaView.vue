<template>
  <div class="container-fluid py-4 px-3 px-md-4 agente-ia-view">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
      <div>
        <h4 class="mb-0 fw-bold">
          <i class="bi bi-cpu-fill me-2 text-primary"></i>
          {{ configMidia.titulo }}
        </h4>
        <div class="text-muted small">{{ configMidia.subtitulo }}</div>
      </div>

      <div class="d-flex flex-wrap gap-2">
        <router-link
          v-if="podeGerir"
          to="/rag-documentos"
          class="btn btn-outline-primary btn-sm d-flex align-items-center"
          title="Gerenciar PDFs da Base de Conhecimento (RAG)"
        >
          <i class="bi bi-file-earmark-pdf me-1"></i>
          Base PDF (RAG)
        </router-link>

        <button
          type="button"
          class="btn btn-outline-danger btn-sm d-flex align-items-center"
          title="Limpar histórico da conversa"
          @click="limparConversa"
        >
          <i class="bi bi-trash3 me-1"></i>
          Limpar conversa
        </button>

        <router-link to="/home" class="btn btn-outline-secondary btn-sm d-flex align-items-center">
          <i class="bi bi-arrow-left me-1"></i>
          Voltar ao Home
        </router-link>
      </div>
    </div>

    <div v-if="!departamentoAutorizado" class="alert alert-warning d-flex align-items-center" role="alert">
      <i class="bi bi-shield-exclamation me-2 fs-5"></i>
      <div>Seu departamento não possui permissão para utilizar o Agente de IA.</div>
    </div>

    <div v-else class="card border-0 shadow-sm">
      <div
        ref="listaMensagensRef"
        class="card-body d-flex flex-column gap-3"
        style="min-height: 360px; max-height: 55vh; overflow-y: auto;"
      >
        <div
          v-for="msg in mensagens"
          :key="msg.id"
          class="p-3 rounded-3"
          :class="
            msg.autor === 'usuario'
              ? 'bg-primary text-white align-self-end'
              : 'bg-light text-dark border align-self-start'
          "
          :style="
            msg.autor === 'agente' && respostaTemTabela(msg.texto)
              ? 'max-width: 100%; width: 100%;'
              : 'max-width: 85%;'
          "
        >
          <template v-if="msg.autor === 'agente'">
            <template v-for="(bloco, idx) in parsearRespostaAgente(msg.texto)" :key="idx">
              <p
                v-if="bloco.tipo === 'texto'"
                class="mb-2 agente-ia-texto-bloco"
                style="white-space: pre-wrap;"
              >
                <template v-for="(seg, sIdx) in formatarSegmentosNegrito(bloco.conteudo)" :key="sIdx">
                  <strong v-if="seg.negrito">{{ seg.texto }}</strong>
                  <span v-else>{{ seg.texto }}</span>
                </template>
              </p>

              <ul v-else-if="bloco.tipo === 'lista'" class="mb-2 ps-3 agente-ia-texto-bloco">
                <li v-for="(item, lIdx) in bloco.itens" :key="lIdx" class="mb-1">
                  <template v-for="(seg, sIdx) in formatarSegmentosNegrito(item)" :key="sIdx">
                    <strong v-if="seg.negrito">{{ seg.texto }}</strong>
                    <span v-else>{{ seg.texto }}</span>
                  </template>
                </li>
              </ul>

              <div v-else-if="bloco.tipo === 'tabela'" class="table-responsive my-2 bg-white rounded border">
                <table class="table table-sm table-striped table-hover align-middle mb-0 small">
                  <thead class="table-light">
                    <tr>
                      <th v-for="(col, cIdx) in bloco.cabecalhos" :key="cIdx" class="text-nowrap px-2 py-2">
                        <template v-for="(seg, sIdx) in formatarSegmentosNegrito(col)" :key="sIdx">
                          <strong v-if="seg.negrito">{{ seg.texto }}</strong>
                          <span v-else>{{ seg.texto }}</span>
                        </template>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, rIdx) in bloco.linhas" :key="rIdx">
                      <td v-for="(cel, celIdx) in row" :key="celIdx" class="text-nowrap px-2 py-1.5">
                        <template v-for="(seg, sIdx) in formatarSegmentosNegrito(cel)" :key="sIdx">
                          <strong v-if="seg.negrito">{{ seg.texto }}</strong>
                          <span v-else>{{ seg.texto }}</span>
                        </template>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>

            <div
              v-if="extrairCitacoes(msg).length"
              class="mt-2 pt-2 border-top d-flex flex-wrap align-items-center gap-1 small text-muted"
            >
              <i class="bi bi-journal-text text-primary me-1"></i>
              <span>Fontes:</span>
              <span
                v-for="(cit, cIdx) in extrairCitacoes(msg)"
                :key="cIdx"
                class="badge bg-white text-dark border fw-normal"
              >
                {{ cit }}
              </span>
            </div>
          </template>

          <span v-else style="white-space: pre-wrap;">{{ msg.texto }}</span>
        </div>

        <div v-if="enviando" class="text-muted small d-flex align-items-center gap-2">
          <span class="spinner-border spinner-border-sm text-primary" role="status"></span>
          <span>Consultando API do Agente de IA...</span>
        </div>

        <div v-if="erro" class="alert alert-danger mb-0">
          {{ erro }}
        </div>
      </div>

      <div class="card-footer bg-white p-3 agente-ia-footer">
        <form class="d-flex gap-2 agente-ia-form" @submit.prevent="enviarPergunta">
          <div class="flex-grow-1 position-relative">
            <input
              ref="inputEntradaRef"
              v-model="entrada"
              type="text"
              class="form-control"
              placeholder="Escreva sua solicitação para o Agente de IA..."
              :disabled="enviando"
              @keydown.tab="aoPressionarTab"
            />

            <div
              v-if="sugestaoAutocomplete && !enviando"
              class="mt-2 small text-muted d-flex flex-wrap align-items-center gap-2 autocomplete-sugestao-box"
            >
              <button
                type="button"
                class="btn btn-link btn-sm p-0 text-decoration-none text-start autocomplete-sugestao-btn"
                title="Clique ou pressione Tab para completar"
                @click="aplicarSugestao(sugestaoAutocomplete)"
              >
                <i class="bi bi-magic me-1 text-primary"></i>
                <span>Completar:</span>
                <strong class="text-dark ms-1">{{ textoSugestao(sugestaoAutocomplete) }}</strong>
              </button>
              <span class="badge bg-light text-secondary border">Tab ou clique</span>
            </div>

            <div
              v-if="sugestoesAutocomplete.length > 1 && !enviando"
              class="d-flex flex-wrap gap-1 mt-2"
            >
              <button
                v-for="(item, idx) in sugestoesAutocomplete.slice(1)"
                :key="`${chaveSugestao(item)}-${idx}`"
                type="button"
                class="btn btn-outline-secondary btn-sm py-0 px-2 small"
                @click="aplicarSugestao(item)"
              >
                {{ textoSugestao(item) }}
              </button>
            </div>
          </div>

          <button
            type="submit"
            class="btn btn-primary px-4 flex-shrink-0"
            :disabled="enviando || !entrada.trim()"
          >
            <i class="bi bi-send-fill me-1"></i>
            Enviar
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from "vue";
import { useAgenteIa } from "@/shared/AgentedeIAIcon/composable/useAgenteIa.js";
import {
  formatarSegmentosNegrito,
  parsearRespostaAgente,
  respostaTemTabela,
} from "@/shared/AgentedeIAIcon/utils/formatarRespostaAgente.js";
import { useRagDocumentos } from "@/modules/rag-documentos/composable/useRagDocumentos.js";

const {
  configMidia,
  departamentoAutorizado,
  enviando,
  entrada,
  erro,
  mensagens,
  sugestaoAutocomplete,
  sugestoesAutocomplete,
  limparConversa,
  enviarPergunta,
  aceitarSugestaoAutocomplete,
} = useAgenteIa();

const { podeGerir } = useRagDocumentos();

const listaMensagensRef = ref(null);
const inputEntradaRef = ref(null);

function textoSugestao(item) {
  if (typeof item === "string") return item.trim();
  if (!item || typeof item !== "object") return "";
  return String(item.texto_sugerido ?? item.texto ?? item.sugestao ?? item.label ?? "").trim();
}

function chaveSugestao(item) {
  if (typeof item === "string") return item;
  return item?.intencao || item?.texto_sugerido || item?.texto || "sug";
}

function extrairCitacoes(msg) {
  const lista = Array.isArray(msg?.citacoes)
    ? msg.citacoes
    : Array.isArray(msg?.fontes)
      ? msg.fontes
      : [];
  return lista
    .map((c) => {
      if (typeof c === "string") return c.trim();
      const titulo = c?.titulo || c?.documento || c?.nome_arquivo || "Documento";
      const pagina = c?.pagina ?? c?.page ?? null;
      return pagina ? `${titulo} • p. ${pagina}` : titulo;
    })
    .filter(Boolean);
}

async function aplicarSugestao(textoSugerido) {
  const alvo = textoSugestao(textoSugerido || sugestaoAutocomplete.value || "");
  if (!alvo) return;
  aceitarSugestaoAutocomplete(alvo);
  await nextTick();
  inputEntradaRef.value?.focus();
}

async function aoPressionarTab(event) {
  if (!sugestaoAutocomplete.value) return;
  event.preventDefault();
  await aplicarSugestao(sugestaoAutocomplete.value);
}

async function rolarParaFim() {
  await nextTick();
  const el = listaMensagensRef.value;
  if (el) {
    el.scrollTop = el.scrollHeight;
  }
}

watch(
  () => [mensagens.value.length, enviando.value],
  () => {
    rolarParaFim();
  },
  { immediate: true }
);
</script>

<style scoped>
.agente-ia-view {
  padding-bottom: 96px !important;
}

.agente-ia-footer {
  padding-right: 88px !important;
}

.agente-ia-texto-bloco:last-child {
  margin-bottom: 0 !important;
}

.autocomplete-sugestao-btn {
  color: inherit;
  max-width: 100%;
  white-space: normal;
}

@media (max-width: 768px) {
  .agente-ia-view {
    padding-bottom: 92px !important;
  }

  .agente-ia-footer {
    padding-right: 76px !important;
  }
}
</style>