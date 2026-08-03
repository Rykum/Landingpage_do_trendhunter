import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom does not implement window.matchMedia. Components that read
// prefers-reduced-motion (CircularRevealHero) need a default stub so they
// can render outside of tests that provide their own via vi.stubGlobal.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

// Mesmo caso do matchMedia: o jsdom não implementa ResizeObserver, e o
// OrbitImages do registro @react-bits o usa sem guarda quando é responsivo.
// O stub nunca dispara — em jsdom não há layout para observar —, então os
// componentes caem no caminho de "ainda não medi", que é o que os testes
// verificam.
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

afterEach(() => cleanup());
