<template>
  <Teleport to="body">
    <Transition name="erp-global-fade">
      <div
        v-if="preloaderVisivel"
        class="erp-global-preloader"
        :class="{ 'sem-backdrop': !preloaderConfig.mostrarBackdrop }"
        role="status"
        aria-live="polite"
      >
        <div class="erp-global-preloader__card">
          <div class="erp-global-preloader__spinner-wrap">
            <div class="spinner-border text-primary" role="status"></div>
            <i
              v-if="preloaderConfig.iconeBootstrap"
              :class="`bi ${preloaderConfig.iconeBootstrap} erp-global-preloader__icon text-primary`"
            ></i>
          </div>

          <div class="erp-global-preloader__texts">
            <div class="erp-global-preloader__title">{{ preloaderConfig.titulo }}</div>
            <div v-if="preloaderConfig.subtitulo" class="erp-global-preloader__subtitle">
              {{ preloaderConfig.subtitulo }}
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { useGlobalPreloader } from "../composables/useGlobalPreloader.js";

const { preloaderVisivel, preloaderConfig } = useGlobalPreloader();
</script>

<style scoped>
.erp-global-preloader {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(248, 250, 252, 0.78);
  backdrop-filter: blur(4px);
}

.erp-global-preloader.sem-backdrop {
  background: transparent;
  backdrop-filter: none;
  pointer-events: none;
}

.erp-global-preloader__card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
}

.erp-global-preloader__spinner-wrap {
  position: relative;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.erp-global-preloader__spinner-wrap .spinner-border {
  width: 38px;
  height: 38px;
  border-width: 2.5px;
}

.erp-global-preloader__icon {
  position: absolute;
  font-size: 0.95rem;
}

.erp-global-preloader__title {
  font-size: 0.92rem;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.25;
}

.erp-global-preloader__subtitle {
  font-size: 0.78rem;
  color: #64748b;
  margin-top: 2px;
}

.erp-global-fade-enter-active,
.erp-global-fade-leave-active {
  transition: opacity 0.22s ease;
}

.erp-global-fade-enter-from,
.erp-global-fade-leave-to {
  opacity: 0;
}
</style>