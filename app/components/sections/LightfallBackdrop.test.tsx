import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import LightfallBackdrop from "./LightfallBackdrop";

// O shader real criaria um contexto WebGL, que o jsdom não implementa. O que
// estes testes verificam é a decisão de montá-lo ou não — o dublê torna essa
// decisão observável sem arrastar o `ogl` para dentro do jsdom.
vi.mock("../Lightfall", () => ({
  default: () => <div data-testid="lightfall-shader" />,
}));

let observerCallback: IntersectionObserverCallback | null = null;

function stubIntersectionObserver() {
  observerCallback = null;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
}

function stubWebgl() {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as never,
  );
}

function mountHero() {
  const hero = document.createElement("section");
  hero.className = "reveal-hero";
  document.body.appendChild(hero);
  return hero;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.querySelectorAll(".reveal-hero").forEach((hero) => hero.remove());
});

describe("LightfallBackdrop", () => {
  it("renderiza uma camada decorativa, invisível para leitores de tela", () => {
    stubReducedMotion();
    const { container } = render(<LightfallBackdrop />);
    const layer = container.querySelector(".lightfall-backdrop");

    expect(layer).toBeInTheDocument();
    expect(layer).toHaveAttribute("aria-hidden", "true");
  });

  it("nasce apagada: os raios não existem sobre a hero", () => {
    stubReducedMotion();
    const { container } = render(<LightfallBackdrop />);

    expect(container.querySelector(".lightfall-backdrop")).toHaveAttribute(
      "data-visible",
      "false",
    );
  });

  it("não monta o shader sob movimento reduzido", async () => {
    stubReducedMotion();
    stubWebgl();
    const { queryByTestId } = render(<LightfallBackdrop />);

    // Uma volta na fila de microtarefas: se o import dinâmico tivesse sido
    // disparado, o dublê já teria montado aqui.
    await act(async () => {});

    expect(queryByTestId("lightfall-shader")).not.toBeInTheDocument();
  });

  it("não monta o shader sem contexto WebGL", async () => {
    const { queryByTestId } = render(<LightfallBackdrop />);

    await act(async () => {});

    expect(queryByTestId("lightfall-shader")).not.toBeInTheDocument();
  });

  it("monta o shader quando há WebGL e o movimento é permitido", async () => {
    stubWebgl();
    const { findByTestId } = render(<LightfallBackdrop />);

    await expect(findByTestId("lightfall-shader")).resolves.toBeInTheDocument();
  });

  it("acende quando a hero sai por completo da viewport", async () => {
    stubIntersectionObserver();
    mountHero();
    const { container } = render(<LightfallBackdrop />);

    act(() => {
      observerCallback?.(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        null as never,
      );
    });

    await waitFor(() => {
      expect(container.querySelector(".lightfall-backdrop")).toHaveAttribute(
        "data-visible",
        "true",
      );
    });
  });

  it("volta a apagar quando a hero reentra na viewport", async () => {
    stubIntersectionObserver();
    mountHero();
    const { container } = render(<LightfallBackdrop />);

    act(() => {
      observerCallback?.(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        null as never,
      );
    });
    act(() => {
      observerCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        null as never,
      );
    });

    await waitFor(() => {
      expect(container.querySelector(".lightfall-backdrop")).toHaveAttribute(
        "data-visible",
        "false",
      );
    });
  });
});
