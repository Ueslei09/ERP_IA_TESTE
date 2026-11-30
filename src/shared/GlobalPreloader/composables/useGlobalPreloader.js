import { ref, computed } from "vue";
import {
  obterConfigPreloader,
  aguardarProximoFrame,
  esperarMs,
} from "../services/preloaderService.js";

const visivel = ref(false);
const configAtual = ref(obterConfigPreloader());
const contadorAtivos = ref(0);
let iniciadoEm = 0;
let timerSeguranca = null;

function limparTimerSeguranca() {
  if (timerSeguranca) {
    clearTimeout(timerSeguranca);
    timerSeguranca = null;
  }
}

export function useGlobalPreloader() {
  const preloaderVisivel = computed(() => visivel.value);
  const preloaderConfig = computed(() => configAtual.value);

  function mostrarPreloader(opcoes = {}) {
    configAtual.value = obterConfigPreloader(opcoes);
    contadorAtivos.value += 1;

    if (!visivel.value) {
      iniciadoEm = Date.now();
      visivel.value = true;
    }

    limparTimerSeguranca();
    timerSeguranca = setTimeout(() => {
      contadorAtivos.value = 0;
      visivel.value = false;
    }, configAtual.value.tempoMaximoMs);
  }

  async function esconderPreloader(forcar = false) {
    if (forcar) {
      contadorAtivos.value = 0;
    } else if (contadorAtivos.value > 0) {
      contadorAtivos.value -= 1;
    }

    if (contadorAtivos.value > 0) return;

    const decorrido = Date.now() - iniciadoEm;
    const restante = (configAtual.value.duracaoMinimaMs || 0) - decorrido;
    if (restante > 0) {
      await esperarMs(restante);
    }

    if (contadorAtivos.value === 0) {
      limparTimerSeguranca();
      visivel.value = false;
    }
  }

  async function executarComPreloader(fn, opcoes = {}) {
    mostrarPreloader(opcoes);
    await aguardarProximoFrame();
    try {
      return await fn();
    } finally {
      await esconderPreloader();
    }
  }

  return {
    preloaderVisivel,
    preloaderConfig,
    mostrarPreloader,
    esconderPreloader,
    executarComPreloader,
  };
}