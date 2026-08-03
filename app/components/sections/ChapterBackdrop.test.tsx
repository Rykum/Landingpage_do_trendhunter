import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import ChapterBackdrop from "./ChapterBackdrop";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("ChapterBackdrop", () => {
  it("renderiza uma camada decorativa invisível para leitores de tela", () => {
    const { container } = render(<ChapterBackdrop />);
    const layer = container.querySelector(".chapter-backdrop");

    expect(layer).toBeInTheDocument();
    expect(layer).toHaveAttribute("aria-hidden", "true");
  });

  it("nasce no primeiro capítulo, sem depender de JavaScript", () => {
    const { container } = render(<ChapterBackdrop />);

    expect(container.querySelector(".chapter-backdrop")).toHaveAttribute(
      "data-chapter",
      "vigilia",
    );
  });

  it("não introduz nenhum conteúdo legível", () => {
    render(<ChapterBackdrop />);

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("observa com uma sentinela de linha média, não um limiar de área", () => {
    // Pino contra regressão: threshold > 0 combinado com rootMargin
    // encolhido impõe um teto de altura de seção (intersectionRatio é
    // normalizado pela altura do alvo) — seções acima do teto nunca
    // disparam. threshold: 0 com uma faixa de 2% no meio da viewport
    // dispara uma vez por seção, qualquer que seja sua altura.
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    let capturedOptions: IntersectionObserverInit | undefined;

    class FakeIntersectionObserver {
      constructor(
        _callback: IntersectionObserverCallback,
        options?: IntersectionObserverInit,
      ) {
        capturedOptions = options;
      }
      observe = observeSpy;
      disconnect = disconnectSpy;
      unobserve = vi.fn();
      takeRecords = vi.fn(() => []);
      root = null;
      rootMargin = "";
      thresholds: ReadonlyArray<number> = [];
    }

    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);

    const section = document.createElement("section");
    section.dataset.chapter = "ruido";
    document.body.appendChild(section);

    try {
      render(<ChapterBackdrop />);

      expect(capturedOptions).toEqual({
        threshold: 0,
        rootMargin: "-49% 0px -49% 0px",
      });
    } finally {
      section.remove();
    }
  });
});
