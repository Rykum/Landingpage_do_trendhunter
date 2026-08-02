/**
 * Matemática de scroll. Funções puras, sem DOM e sem GSAP, para que o
 * comportamento das seções possa ser verificado sem navegador.
 */

export function clamp01(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}

export type Stage = {
  index: number;
  local: number;
};

/**
 * Divide um progresso 0–1 em `stages` fatias iguais, devolvendo qual fatia
 * está ativa e o progresso dentro dela.
 */
export function stageProgress(progress: number, stages: number): Stage {
  if (stages <= 0) return { index: 0, local: 0 };

  const scaled = clamp01(progress) * stages;
  const index = Math.min(stages - 1, Math.floor(scaled));

  return { index, local: clamp01(scaled - index) };
}

export type ScatterOffset = {
  /** Deslocamento horizontal em porcentagem da largura do item. */
  x: number;
  /** Deslocamento vertical em porcentagem da altura do item. */
  y: number;
  /** Rotação em graus. */
  rotate: number;
};

const SCATTER_X = 34;
const SCATTER_Y = 18;
const SCATTER_ROTATE = 7;

/** Ruído determinístico 0–1. Mesma entrada, mesma saída, em qualquer ambiente. */
function noise(input: number): number {
  const value = Math.sin(input * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * Posição inicial dispersa de um estilhaço. Determinística de propósito: o
 * servidor, o cliente e o teste precisam chegar ao mesmo lugar, senão a
 * hidratação diverge.
 */
export function scatterOffset(seed: number, index: number): ScatterOffset {
  return {
    x: (noise(seed + index * 3.7) - 0.5) * 2 * SCATTER_X,
    y: (noise(seed + index * 9.1 + 1) - 0.5) * 2 * SCATTER_Y,
    rotate: (noise(seed + index * 5.3 + 2) - 0.5) * 2 * SCATTER_ROTATE,
  };
}

/** Fração do percurso que cada item ocupa. Janelas se sobrepõem. */
const STAGGER_WINDOW = 0.55;

/**
 * Progresso individual de um item dentro de uma revelação escalonada. O
 * primeiro item parte de 0 e o último termina em 1, com sobreposição entre
 * as janelas para o movimento não ficar picotado.
 */
export function stagger(
  index: number,
  total: number,
  progress: number,
): number {
  if (total <= 1) return clamp01(progress);

  const start = (index * (1 - STAGGER_WINDOW)) / (total - 1);
  return clamp01((clamp01(progress) - start) / STAGGER_WINDOW);
}
