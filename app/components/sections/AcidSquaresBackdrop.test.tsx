import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import AcidSquaresBackdrop from "./AcidSquaresBackdrop";

// Mesmo arranjo do Lightfall e do Plasma: o shader real criaria um contexto
// WebGL, que o jsdom não implementa. O dublê torna observável a decisão de
// montá-lo, sem arrastar o `ogl` para dentro do jsdom.
vi.mock("../AcidSquares", () => ({
  default: () => <div data-testid="acid-squares-shader" />,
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

/**
 * Os quadrados pedem WebGL2, como o plasma. O dublê responde só a "webgl2"
 * para que um teste possa negar essa versão concedendo a 1 — o aparelho em
 * que a camada não pode montar.
 */
function stubWebgl({ version2 }: { version2: boolean }) {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    ((kind: string) => {
      if (kind === "webgl2") return version2 ? ({} as never) : null;
      return {} as never;
    }) as never,
  );
}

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
 * A camada é fixa na viewport e observa a seção do encerramento, não a si
 * mesma — é assim que ela acende ao chegar lá sem deslizar junto com a
 * rolagem. Sem este elemento no documento o efeito sai cedo e nenhum
 * observador chega a ser criado.
 */
function mountSection() {
  const section = document.createElement("section");
  section.id = "contato";
  document.body.appendChild(section);
}

function approachSection() {
  observerCallback?.(
    [{ isIntersecting: true } as IntersectionObserverEntry],
    {} as IntersectionObserver,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("AcidSquaresBackdrop", () => {
  it("esconde a camada dos leitores de tela", () => {
    stubReducedMotion();
    const { getByTestId } = render(<AcidSquaresBackdrop />);

    expect(getByTestId("acid-squares-backdrop")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("não monta o shader sob movimento reduzido", async () => {
    stubReducedMotion();
    stubIntersectionObserver();
    stubWebgl({ version2: true });
    mountSection();

    const { queryByTestId } = render(<AcidSquaresBackdrop />);
    await act(async () => {});
    act(() => approachSection());

    expect(queryByTestId("acid-squares-shader")).not.toBeInTheDocument();
  });

  it("não monta o shader num aparelho que só tem WebGL1", async () => {
    // O registro escreve os shaders em `#version 300 es`. Concedendo WebGL1
    // e negando o 2, a porta precisa recusar.
    stubNormalMotion();
    stubIntersectionObserver();
    stubWebgl({ version2: false });
    mountSection();

    const { queryByTestId } = render(<AcidSquaresBackdrop />);
    await act(async () => {});
    act(() => approachSection());

    expect(queryByTestId("acid-squares-shader")).not.toBeInTheDocument();
  });

  it("espera a seção se aproximar antes de montar o shader", async () => {
    stubNormalMotion();
    stubIntersectionObserver();
    stubWebgl({ version2: true });
    mountSection();

    const { queryByTestId, getByTestId } = render(<AcidSquaresBackdrop />);
    await act(async () => {});

    // A camada existe desde o primeiro render — é ela que dá o fundo sólido
    // à seção —, mas o contexto WebGL só é criado perto da hora.
    expect(getByTestId("acid-squares-backdrop")).toBeInTheDocument();
    expect(queryByTestId("acid-squares-shader")).not.toBeInTheDocument();

    act(() => approachSection());
    await waitFor(() => {
      expect(getByTestId("acid-squares-shader")).toBeInTheDocument();
    });
  });
});
