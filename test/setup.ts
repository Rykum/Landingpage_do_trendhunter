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

// Mesmo caso do matchMedia e do ResizeObserver: o jsdom não implementa
// IntersectionObserver. Vários componentes do registro @react-bits o
// constroem sem guarda — o TextType com `startOnVisible`, o Plasma e o
// AcidSquares para pausar fora da tela. O stub nunca dispara — em jsdom não
// há rolagem nem layout para observar —, então esses componentes ficam no
// estado inicial, que é o que os testes verificam. Quem precisa de um
// observador que dispare traz o próprio dublê (ver PlasmaBackdrop.test.tsx).
// Componentes próprios do projeto continuam checando
// `typeof IntersectionObserver === "undefined"` por conta deles.
if (typeof globalThis.IntersectionObserver === "undefined") {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
    readonly root = null;
    readonly rootMargin = "";
    readonly thresholds = [];
  } as unknown as typeof IntersectionObserver;
}

afterEach(() => cleanup());
