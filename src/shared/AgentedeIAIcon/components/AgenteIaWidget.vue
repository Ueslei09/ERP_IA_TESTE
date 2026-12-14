<template>
  <div
    v-if="podeExibirIcone"
    class="agente-ia-wrapper position-fixed bottom-0 end-0 p-3 p-sm-4"
  >
    <Transition name="agente-ia-painel-anim">
      <div
        v-if="painelAberto"
        class="card border-0 shadow-lg agente-ia-painel mb-3"
        role="dialog"
        aria-label="Agente de IA do ERP"
      >
        <div class="card-header bg-dark text-white d-flex align-items-center justify-content-between py-2 px-3">
          <div class="d-flex align-items-center gap-2 text-truncate">
            <i class="bi bi-cpu-fill text-info fs-5"></i>
            <div class="text-truncate">
              <div class="fw-semibold small lh-sm">{{ configMidia.titulo }}</div>
              <div class="text-white-50" style="font-size: 0.72rem;">
                {{ configMidia.subtitulo }}
              </div>
            </div>
          </div>

          <div class="d-flex align-items-center gap-1">
            <button
              type="button"
              class="btn btn-sm btn-outline-light py-0 px-2"
              title="Limpar conversa"
              @click="limparConversa"
            >
              <i class="bi bi-trash3"></i>
            </button>
            <button
              type="button"
              class="btn btn-sm btn-outline-light py-0 px-2"
              title="Abrir rota do Agente IA"
              @click="abrirRotaCompletaAgente"
            >
              <i class="bi bi-box-arrow-up-right"></i>
            </button>
            <button
              type="button"
              class="btn btn-sm btn-close btn-close-white"
              aria-label="Fechar"
              @click="alternarPainel"
            ></button>
          </div>
        </div>

        <div
          ref="listaMensagensWidgetRef"
          class="card-body p-3 agente-ia-mensagens d-flex flex-column gap-2"
        >
          <div
            v-for="msg in mensagens"
            :key="msg.id"
            class="p-2 rounded-3 small"
            :class="
              msg.autor === 'usuario'
                ? 'bg-primary text-white align-self-end agente-ia-bubble-user'
                : 'bg-light text-dark border align-self-start agente-ia-bubble-bot'
            "
            :style="
              msg.autor === 'agente' && respostaTemTabela(msg.texto)
                ? 'max-width: 100%; width: 100%;'
                : undefined
            "
          >
            <template v-if="msg.autor === 'agente'">
              <template v-for="(bloco, idx) in parsearRespostaAgente(msg.texto)" :key="idx">
                <p
                  v-if="bloco.tipo === 'texto'"
                  class="mb-1 agente-ia-texto-bloco"
                  style="white-space: pre-wrap;"
                >
                  <template v-for="(seg, sIdx) in formatarSegmentosNegrito(bloco.conteudo)" :key="sIdx">
                    <strong v-if="seg.negrito">{{ seg.texto }}</strong>
                    <span v-else>{{ seg.texto }}</span>
                  </template>
                </p>

                <ul v-else-if="bloco.tipo === 'lista'" class="mb-1 ps-3 agente-ia-texto-bloco">
                  <li v-for="(item, lIdx) in bloco.itens" :key="lIdx" class="mb-0.5">
                    <template v-for="(seg, sIdx) in formatarSegmentosNegrito(item)" :key="sIdx">
                      <strong v-if="seg.negrito">{{ seg.texto }}</strong>
                      <span v-else>{{ seg.texto }}</span>
                    </template>
                  </li>
                </ul>

                <div v-else-if="bloco.tipo === 'tabela'" class="table-responsive my-1 bg-white rounded border">
                  <table class="table table-sm table-striped table-hover align-middle mb-0" style="font-size: 0.75rem;">
                    <thead class="table-light">
                      <tr>
                        <th v-for="(col, cIdx) in bloco.cabecalhos" :key="cIdx" class="text-nowrap px-2 py-1">
                          <template v-for="(seg, sIdx) in formatarSegmentosNegrito(col)" :key="sIdx">
                            <strong v-if="seg.negrito">{{ seg.texto }}</strong>
                            <span v-else>{{ seg.texto }}</span>
                          </template>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in bloco.linhas" :key="rIdx">
                        <td v-for="(cel, celIdx) in row" :key="celIdx" class="text-nowrap px-2 py-1">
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
            </template>

            <span v-else style="white-space: pre-wrap;">{{ msg.texto }}</span>
          </div>

          <div v-if="enviando" class="text-muted small d-flex align-items-center gap-2">
            <span class="spinner-border spinner-border-sm text-primary" role="status"></span>
            <span>Consultando agente...</span>
          </div>

          <div v-if="erro" class="alert alert-danger py-1 px-2 small mb-0">
            {{ erro }}
          </div>
        </div>

        <div class="card-footer bg-white border-top p-2">
          <form class="d-flex gap-2" @submit.prevent="enviarPergunta">
            <div class="flex-grow-1">
              <input
                ref="inputWidgetRef"
                v-model="entrada"
                type="text"
                class="form-control form-control-sm"
                placeholder="Digite sua pergunta..."
                :disabled="enviando"
                @keydown.tab="aoPressionarTabWidget"
              />

              <div
                v-if="sugestaoAutocomplete && !enviando"
                class="mt-1 text-muted d-flex flex-wrap align-items-center gap-1"
                style="font-size: 0.72rem;"
              >
                <button
                  type="button"
                  class="btn btn-link btn-sm p-0 text-decoration-none text-start agente-ia-sugestao-btn"
                  title="Clique ou pressione Tab para completar"
                  @click="aplicarSugestaoWidget(sugestaoAutocomplete)"
                >
                  <i class="bi bi-magic me-1 text-primary"></i>
                  <span>Completar:</span>
                  <strong class="text-dark ms-1">{{ sugestaoAutocomplete }}</strong>
                </button>
              </div>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-sm px-3 align-self-start"
              :disabled="enviando || !entrada.trim()"
              aria-label="Enviar"
            >
              <i class="bi bi-send-fill"></i>
            </button>
          </form>
        </div>
      </div>
    </Transition>

    <Transition name="agente-ia-entrada" appear>
      <div class="d-flex justify-content-end">
        <button
          type="button"
          class="btn rounded-circle shadow-lg d-flex align-items-center justify-content-center p-0 agente-ia-fab"
          :title="configMidia.titulo"
          :aria-label="configMidia.titulo"
          @click="alternarPainel"
        >
          <img
            v-if="(configMidia.tipo === 'image' || configMidia.tipo === 'gif') && configMidia.src"
            :src="configMidia.src"
            :alt="configMidia.alt"
            class="agente-ia-midia"
          />

          <template v-else-if="configMidia.tipo === 'video' && configMidia.src">
            <img
              v-if="configMidia.poster"
              :src="configMidia.poster"
              :alt="configMidia.alt"
              class="agente-ia-midia agente-ia-poster"
              :class="{ 'is-oculto': mostrarVideo }"
            />
            <video
              ref="videoRef"
              :src="srcVideoCodificado"
              :poster="configMidia.poster || undefined"
              class="agente-ia-midia agente-ia-video"
              :class="{ 'is-visivel': mostrarVideo }"
              preload="auto"
              autoplay
              loop
              muted
              playsinline
              @loadeddata="iniciarReproducao"
              @canplay="iniciarReproducao"
              @playing="marcarVideoTocando"
              @error="tratarErroVideo"
            ></video>
          </template>

          <span v-else class="position-relative d-flex align-items-center justify-content-center gap-1">
            <i class="bi fs-5" :class="configMidia.iconeBootstrap"></i>
            <span class="fw-bold" style="font-size: 0.72rem;">IA</span>
          </span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from "vue";
import { useAgenteIa } from "@/shared/AgentedeIAIcon/composable/useAgenteIa.js";
import {
  formatarSegmentosNegrito,
  parsearRespostaAgente,
  respostaTemTabela,
} from "@/shared/AgentedeIAIcon/utils/formatarRespostaAgente.js";

const {
  configMidia,
  podeExibirIcone,
  videoLiberado,
  painelAberto,
  enviando,
  entrada,
  erro,
  mensagens,
  sugestaoAutocomplete,
  alternarPainel,
  abrirRotaCompletaAgente,
  limparConversa,
  enviarPergunta,
  aceitarSugestaoAutocomplete,
} = useAgenteIa();

const videoRef = ref(null);
const videoPronto = ref(false);
const listaMensagensWidgetRef = ref(null);
const inputWidgetRef = ref(null);

async function aplicarSugestaoWidget(textoSugerido) {
  const alvo = String(textoSugerido || sugestaoAutocomplete.value || "").trim();
  if (!alvo) return;
  aceitarSugestaoAutocomplete(alvo);
  await nextTick();
  inputWidgetRef.value?.focus();
}

async function aoPressionarTabWidget(event) {
  if (!sugestaoAutocomplete.value) return;
  event.preventDefault();
  await aplicarSugestaoWidget(sugestaoAutocomplete.value);
}

const srcVideoCodificado = computed(() => {
  const raw = String(configMidia.value?.src || "");
  if (!raw) return "";
  try {
    return encodeURI(decodeURI(raw));
  } catch {
    return encodeURI(raw);
  }
});

const mostrarVideo = computed(() => {
  return Boolean(videoPronto.value && (videoLiberado?.value ?? true));
});

function marcarVideoTocando() {
  videoPronto.value = true;
}

function tratarErroVideo() {
  videoPronto.value = false;
}

async function iniciarReproducao() {
  const el = videoRef.value;
  if (!el) return;
  await nextTick();
  el.muted = true;
  el.defaultMuted = true;

  try {
    const playPromise = el.play?.();
    if (playPromise && typeof playPromise.then === "function") {
      await playPromise;
    }
    videoPronto.value = true;
  } catch {
    // Mantém o poster caso o navegador bloqueie autoplay
  }
}

async function rolarWidgetParaFim() {
  await nextTick();
  const el = listaMensagensWidgetRef.value;
  if (el) {
    el.scrollTop = el.scrollHeight;
  }
}

watch(
  () => [mensagens.value.length, enviando.value, painelAberto.value],
  () => {
    if (painelAberto.value) {
      rolarWidgetParaFim();
    }
  }
);

watch(
  [podeExibirIcone, videoLiberado],
  ([visivel, liberado]) => {
    if (!visivel) {
      videoPronto.value = false;
      return;
    }
    if (liberado !== false) {
      iniciarReproducao();
    }
  },
  { immediate: true }
);

onMounted(() => {
  if (podeExibirIcone.value) {
    iniciarReproducao();
  }
});
</script>

<style scoped>
.agente-ia-wrapper {
  position: fixed !important;
  right: 25px !important;
  bottom: 24px !important;
  z-index: 99999 !important;
  max-width: 100vw;
}

.agente-ia-fab {
  position: relative;
  width: 58px;
  height: 58px;
  background-color: #0f172a;
  border: 2px solid rgba(255, 255, 255, 0.16);
  color: #ffffff;
  overflow: hidden;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}

.agente-ia-fab:hover {
  transform: scale(1.06);
}

.agente-ia-midia {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.agente-ia-poster {
  position: absolute;
  inset: 0;
  z-index: 2;
  opacity: 1;
  transition: opacity 0.25s ease;
}

.agente-ia-poster.is-oculto {
  opacity: 0;
  pointer-events: none;
}

.agente-ia-video {
  position: relative;
  z-index: 1;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.agente-ia-video.is-visivel {
  z-index: 3;
  opacity: 1;
}

.agente-ia-painel {
  width: min(360px, calc(100vw - 2rem));
  border-radius: 1rem;
  overflow: hidden;
}

.agente-ia-mensagens {
  max-height: 280px;
  overflow-y: auto;
}

.agente-ia-bubble-user,
.agente-ia-bubble-bot {
  max-width: 85%;
  word-break: break-word;
}

.agente-ia-texto-bloco:last-child {
  margin-bottom: 0 !important;
}

.agente-ia-sugestao-btn {
  color: inherit;
  font-size: 0.72rem;
  max-width: 100%;
  white-space: normal;
}

.agente-ia-entrada-enter-active,
.agente-ia-entrada-leave-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.agente-ia-entrada-enter-from,
.agente-ia-entrada-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.9);
}

.agente-ia-painel-anim-enter-active,
.agente-ia-painel-anim-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.agente-ia-painel-anim-enter-from,
.agente-ia-painel-anim-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
</style>