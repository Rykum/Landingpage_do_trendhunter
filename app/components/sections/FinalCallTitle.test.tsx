import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { FINAL_CTA } from "../site-content";
import FinalCallTitle from "./FinalCallTitle";

// O StrokeText real importa gsap e ScrollTrigger estaticamente. O dublê
// torna observável a decisão de carregá-lo, sem arrastar o gsap para o
// jsdom — que é justamente a garantia que o import dinâmico protege.
vi.mock("../StrokeText", () => ({
  default: () => <svg data-testid="stroke-text" />,
}));

function stubNormalMotion() {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}

/**
 * O título só carrega o efeito quando a seção se aproxima. O stub global de
 * test/setup.ts nunca dispara — de propósito, para os demais componentes
 * ficarem no estado inicial —, então aqui precisamos de um que dispare.
 */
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

function approachSection() {
  observerCallback?.(
    [{ isIntersecting: true } as IntersectionObserverEntry],
    {} as IntersectionObserver,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("FinalCallTitle", () => {
  it("mantém o título legível e íntegro sob movimento reduzido", async () => {
    // Sem movimento não há traçado: o h2 mostra a frase inteira de uma vez, e
    // o StrokeText — que importa gsap estaticamente — nunca é carregado.
    stubReducedMotion();
    render(<FinalCallTitle />);
    await act(async () => {});

    const heading = screen.getByRole("heading", { name: FINAL_CTA.title });
    expect(heading).toBeVisible();
    expect(screen.queryByTestId("stroke-text")).not.toBeInTheDocument();
  });

  it("mantém o id que o aria-labelledby da seção aponta", () => {
    stubReducedMotion();
    const { container } = render(<FinalCallTitle />);

    // A seção se anuncia por este id. Se ele sumir junto com o efeito, a
    // região perde o nome na lista do leitor de tela.
    expect(container.querySelector("h2")).toHaveAttribute(
      "id",
      "contato-titulo",
    );
  });

  it("só carrega o efeito quando a seção se aproxima", async () => {
    // O traço nasce invisível (dash deslocado, máscara zerada). Montá-lo
    // longe da vista significaria desenhá-lo sem ninguém olhando; e deixar
    // isso a cargo de um ScrollTrigger arriscaria não disparar nunca, com o
    // título ficando em branco. Daí o gatilho ser este observador.
    stubNormalMotion();
    stubIntersectionObserver();
    render(<FinalCallTitle />);
    await act(async () => {});

    expect(screen.queryByTestId("stroke-text")).not.toBeInTheDocument();

    act(() => approachSection());
    await waitFor(() => {
      expect(screen.getByTestId("stroke-text")).toBeInTheDocument();
    });
  });

  it("com o traçado desenhado, o nome acessível continua sendo a frase inteira", async () => {
    stubNormalMotion();
    stubIntersectionObserver();
    render(<FinalCallTitle />);
    await act(async () => {});
    act(() => approachSection());

    await waitFor(() => {
      expect(screen.getByTestId("stroke-text")).toBeInTheDocument();
    });

    // O SVG é decorativo; quem carrega o texto é o span oculto. Sem isso o
    // h2 ficaria sem nome acessível assim que o efeito assumisse.
    expect(
      screen.getByRole("heading", { name: FINAL_CTA.title }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("stroke-text").closest("[aria-hidden]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
