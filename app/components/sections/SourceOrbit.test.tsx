import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
// Import só de efeito, e é o ponto todo dele: o componente traz o
// OrbitImages por `import()` para manter o `motion` (130 KB) fora do caminho
// crítico da página, mas na bancada isso jogaria a transformação do `motion`
// pelo vite — vários segundos, nesta máquina — para dentro do orçamento de
// tempo de um teste ou de uma hook, que é onde ela estoura. Importado aqui,
// o custo é pago na coleta do módulo, que não tem timeout, e o `import()` do
// componente resolve do cache. É a mesma propriedade que o import estático
// original tinha; o que mudou foi só quem paga.
import "../OrbitImages";
import SourceOrbit from "./SourceOrbit";

const MARKS = [
  "/marcas/tiktok.svg",
  "/marcas/youtube.svg",
  "/marcas/instagram.svg",
  "/marcas/facebook.svg",
  "/marcas/mercadolivre.svg",
  "/marcas/shopee.svg",
];

/**
 * Stub de `matchMedia` que responde por conteúdo da query, ao contrário de
 * `stubReducedMotion` (test/reduced-motion.ts), que só cobre a preferência
 * de movimento. Aqui o componente também consulta `(min-width: 1024px)`,
 * então o stub precisa diferenciar as duas consultas por teste.
 */
function stubMedia({
  isWide,
  reduceMotion,
}: {
  isWide: boolean;
  reduceMotion: boolean;
}): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("min-width") ? isWide : reduceMotion,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}

afterEach(() => vi.unstubAllGlobals());

// A órbita chega por import dinâmico, então o primeiro render é sempre
// vazio: os dois testes abaixo esperam o módulo assentar antes de olhar o
// DOM. Com o módulo já transformado (ver o import de efeito no topo), o
// `waitFor` padrão basta.

describe("SourceOrbit", () => {
  it("não renderiza nada abaixo de 1024px", () => {
    stubMedia({ isWide: false, reduceMotion: false });
    const { container } = render(<SourceOrbit />);

    expect(container).toBeEmptyDOMElement();
    expect(container.querySelector(".signal-watch__orbit")).toBeNull();
  });

  it("acima de 1024px, sob movimento reduzido, renderiza a órbita com as seis marcas, todas aria-hidden", async () => {
    stubMedia({ isWide: true, reduceMotion: true });
    const { container } = render(<SourceOrbit />);

    await waitFor(() => {
      expect(container.querySelector(".signal-watch__orbit")).not.toBeNull();
    });

    const orbit = container.querySelector(".signal-watch__orbit");
    expect(orbit).toHaveAttribute("aria-hidden", "true");

    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(MARKS.length);
    MARKS.forEach((src) => {
      const match = Array.from(images).some((img) =>
        img.getAttribute("src")?.endsWith(src),
      );
      expect(match).toBe(true);
    });
  });

  it("acima de 1024px monta o cristal como conteúdo central da órbita", async () => {
    stubMedia({ isWide: true, reduceMotion: true });
    const { container } = render(<SourceOrbit />);

    await waitFor(() => {
      expect(container.querySelector(".orbit-center-content")).not.toBeNull();
    });

    const centerContent = container.querySelector(".orbit-center-content");
    expect(centerContent?.querySelector(".crystal-scene")).not.toBeNull();
  });
});
