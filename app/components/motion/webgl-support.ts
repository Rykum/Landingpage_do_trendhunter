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
