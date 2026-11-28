<template>
  <div class="container-fluid py-4 px-3 px-md-4">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
      <div>
        <h4 class="mb-0 fw-bold">
          <i class="bi bi-cpu-fill me-2 text-primary"></i>
          {{ configMidia.titulo }}
        </h4>
        <div class="text-muted small">{{ configMidia.subtitulo }}</div>
      </div>

      <router-link to="/home" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left me-1"></i>
        Voltar ao Home
      </router-link>
    </div>

    <div v-if="!departamentoAutorizado" class="alert alert-warning d-flex align-items-center" role="alert">
      <i class="bi bi-shield-exclamation me-2 fs-5"></i>
      <div>Seu departamento não possui permissão para utilizar o Agente de IA.</div>
    </div>

    <div v-else class="card border-0 shadow-sm">
      <div class="card-body d-flex flex-column gap-3" style="min-height: 360px; max-height: 55vh; overflow-y: auto;">
        <div
          v-for="msg in mensagens"
          :key="msg.id"
          class="p-3 rounded-3"
          :class="
            msg.autor === 'usuario'
              ? 'bg-primary text-white align-self-end'
              : 'bg-light text-dark border align-self-start'
          "
          style="max-width: 85%; white-space: pre-wrap;"
        >
          {{ msg.texto }}
        </div>

        <div v-if="enviando" class="text-muted small d-flex align-items-center gap-2">
          <span class="spinner-border spinner-border-sm text-primary" role="status"></span>
          <span>Consultando API do Agente de IA...</span>
        </div>

        <div v-if="erro" class="alert alert-danger mb-0">
          {{ erro }}
        </div>
      </div>

      <div class="card-footer bg-white p-3">
        <form class="d-flex gap-2" @submit.prevent="enviarPergunta">
          <input
            v-model="entrada"
            type="text"
            class="form-control"
            placeholder="Escreva sua solicitação para o Agente de IA..."
            :disabled="enviando"
          />
          <button type="submit" class="btn btn-primary px-4" :disabled="enviando || !entrada.trim()">
            <i class="bi bi-send-fill me-1"></i>
            Enviar
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAgenteIa } from "@/shared/AgentedeIAIcon/composable/useAgenteIa.js";

const {
  configMidia,
  departamentoAutorizado,
  enviando,
  entrada,
  erro,
  mensagens,
  enviarPergunta,
} = useAgenteIa();
</script>