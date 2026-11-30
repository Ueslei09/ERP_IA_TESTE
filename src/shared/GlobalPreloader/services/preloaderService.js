const CONFIG_PADRAO = {
  titulo: "Carregando...",
  subtitulo: "Preparando ambiente do ERP",
  iconeBootstrap: "bi-cpu-fill",
  duracaoMinimaMs: 180,
  tempoMaximoMs: 4000,
  mostrarBackdrop: true,
};

export function obterConfigPreloader(override = {}) {
  return {
    ...CONFIG_PADRAO,
    ...(override && typeof override === "object" ? override : {}),
  };
}

export function aguardarProximoFrame() {
  if (typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
}

export function esperarMs(ms = 0) {
  const tempo = Math.max(0, Number(ms) || 0);
  if (tempo === 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, tempo));
}