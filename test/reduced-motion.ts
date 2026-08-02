import { vi } from "vitest";

/**
 * Força `prefers-reduced-motion: reduce`. Os testes de seção rodam nesse
 * modo de propósito: é a prova de que o conteúdo é legível sem animação,
 * e evita que o GSAP seja carregado dentro do jsdom.
 */
export function stubReducedMotion(): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}
