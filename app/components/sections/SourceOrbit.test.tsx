import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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

describe("SourceOrbit", () => {
  it("não renderiza nada abaixo de 1024px", () => {
    stubMedia({ isWide: false, reduceMotion: false });
    const { container } = render(<SourceOrbit />);

    expect(container).toBeEmptyDOMElement();
    expect(container.querySelector(".signal-watch__orbit")).toBeNull();
  });

  it("acima de 1024px, sob movimento reduzido, renderiza a órbita com as seis marcas, todas aria-hidden", () => {
    stubMedia({ isWide: true, reduceMotion: true });
    const { container } = render(<SourceOrbit />);

    const orbit = container.querySelector(".signal-watch__orbit");
    expect(orbit).not.toBeNull();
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

  it("acima de 1024px monta o cristal como conteúdo central da órbita", () => {
    stubMedia({ isWide: true, reduceMotion: true });
    const { container } = render(<SourceOrbit />);

    const core = container.querySelector(".source-orbit__core");
    expect(core).not.toBeNull();
    expect(core?.querySelector(".crystal-scene")).not.toBeNull();
  });

  it("cada marca carrega alt vazio, já que o container inteiro é aria-hidden", () => {
    stubMedia({ isWide: true, reduceMotion: true });
    const { container } = render(<SourceOrbit />);

    const images = container.querySelectorAll(".source-orbit__mark img");
    expect(images).toHaveLength(MARKS.length);
    images.forEach((img) => {
      expect(img).toHaveAttribute("alt", "");
    });
  });
});
