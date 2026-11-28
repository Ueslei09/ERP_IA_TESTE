<template>
  <div
    v-if="podeExibirIcone"
    class="agente-ia-wrapper position-fixed bottom-0 end-0 p-3 p-sm-4"
  >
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

      <div class="card-body p-3 agente-ia-mensagens d-flex flex-column gap-2">
        <div
          v-for="msg in mensagens"
          :key="msg.id"
          class="p-2 rounded-3 small"
          :class="
            msg.autor === 'usuario'
              ? 'bg-primary text-white align-self-end agente-ia-bubble-user'
              : 'bg-light text-dark border align-self-start agente-ia-bubble-bot'
          "
        >
          {{ msg.texto }}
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
          <input
            v-model="entrada"
            type="text"
            class="form-control form-control-sm"
            placeholder="Digite sua pergunta..."
            :disabled="enviando"
          />
          <button
            type="submit"
            class="btn btn-primary btn-sm px-3"
            :disabled="enviando || !entrada.trim()"
            aria-label="Enviar"
          >
            <i class="bi bi-send-fill"></i>
          </button>
        </form>
      </div>
    </div>

    <div class="d-flex justify-content-end">
      <button
        type="button"
        class="btn btn-primary rounded-circle shadow-lg d-flex align-items-center justify-content-center p-0 agente-ia-fab"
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
        <video
          v-else-if="configMidia.tipo === 'video' && configMidia.src"
          :src="configMidia.src"
          class="agente-ia-midia"
          autoplay
          loop
          muted
          playsinline
        ></video>
        <span v-else class="position-relative d-flex align-items-center justify-content-center gap-1">
          <i class="bi fs-5" :class="configMidia.iconeBootstrap"></i>
          <span class="fw-bold" style="font-size: 0.72rem;">IA</span>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { useAgenteIa } from "@/shared/AgentedeIAIcon/composable/useAgenteIa.js";

const {
  configMidia,
  podeExibirIcone,
  painelAberto,
  enviando,
  entrada,
  erro,
  mensagens,
  alternarPainel,
  abrirRotaCompletaAgente,
  enviarPergunta,
} = useAgenteIa();
</script>

<style scoped>
.agente-ia-wrapper {
  position: fixed !important;
  right: 24px !important;
  bottom: 24px !important;
  z-index: 99999 !important;
  max-width: 100vw;
}

.agente-ia-fab {
  width: 58px;
  height: 58px;
  background-color: #0d6efd;
  color: #ffffff;
  overflow: hidden;
  transition: transform 0.2s ease;
}

.agente-ia-fab:hover {
  transform: scale(1.06);
}

.agente-ia-midia {
  width: 100%;
  height: 100%;
  object-fit: cover;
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
</style>