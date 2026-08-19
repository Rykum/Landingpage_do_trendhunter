/** Núcleos mínimos. Abaixo disso o cristal rouba frames do scroll. */
const MIN_CORES = 4;

/** Abaixo desta largura não há espaço de composição para o objeto. */
const MIN_WIDTH = 1024;

function hasWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

/**
 * WebGL2 especificamente, não "algum WebGL". O plasma pede `webgl: 2` ao
 * ogl e escreve os shaders em `#version 300 es`; num aparelho que só tem
 * WebGL1 o ogl cai para a versão 1 e os shaders não compilam — a camada
 * ficaria preta em vez de ausente, que é pior que não existir.
 */
function hasWebgl2(): boolean {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * Portas de capacidade para o cristal. Todas precisam passar: na dúvida,
 * a página fica sem o objeto, que é decorativo por definição.
 */
export function canRenderCrystal(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof document === "undefined") return false;
  if (typeof navigator === "undefined") return false;
  if (typeof window.matchMedia !== "function") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if ((window.innerWidth ?? 0) < MIN_WIDTH) return false;
  if ((navigator.hardwareConcurrency ?? 0) < MIN_CORES) return false;

  return hasWebgl();
}

/**
 * Portas para o fundo de raios. Deliberadamente mais frouxas que as do
 * cristal: não há porta de largura nem de núcleos — decisão do dono do
 * projeto, registrada em
 * docs/superpowers/specs/2026-08-03-lightfall-fundo-design.md. Sobram as
 * duas que não são preferência e sim correção: sob movimento reduzido não
 * há animação de fundo, e sem contexto WebGL não há o que montar.
 */
export function canRenderLightfall(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof document === "undefined") return false;
  if (typeof window.matchMedia !== "function") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

  return hasWebgl();
}

/**
 * Portas para as camadas de fundo escritas em WebGL2 — hoje o plasma e os
 * quadrados ácidos. Mesmo par de portas do Lightfall (sob movimento
 * reduzido não há fundo animado), com WebGL2 no lugar de WebGL pelo motivo
 * explicado em `hasWebgl2`. Uma função só porque a condição é a mesma: os
 * dois componentes pedem `webgl: 2` ao ogl e escrevem `#version 300 es`.
 */
export function canRenderWebgl2Layer(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof document === "undefined") return false;
  if (typeof window.matchMedia !== "function") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

  return hasWebgl2();
}
