import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import PlasmaBackdrop from "./PlasmaBackdrop";

// Mesmo arranjo do LightfallBackdrop: o shader real criaria um contexto
// WebGL, que o jsdom não implementa. O dublê torna observável a decisão de
// montá-lo, sem arrastar o `ogl` para dentro do jsdom.
vi.mock("../Plasma", () => ({
  default: () => <div data-testid="plasma-shader" />,
}));

/**
 * O componente monta dois observers — o de início, na seção dos pilares, e o
 * de fim, no encerramento. O dublê indexa os callbacks pelo elemento que
 * cada um observa, senão o segundo sobrescreveria o primeiro e os testes
 * estariam disparando o observer errado sem perceber.
 */
const callbacks = new Map<string, IntersectionObserverCallback>();

function stubIntersectionObserver() {
  callbacks.clear();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private readonly callback: IntersectionObserverCallback) {}
      observe(target: Element) {
        callbacks.set(target.id, this.callback);
      }
      unobserve() {}
      disconnect() {}
    },
  );
}

/** Entrega um lote ao observer de um elemento específico. */
function fire(id: string, entry: Partial<IntersectionObserverEntry>) {
  callbacks.get(id)?.(
    [entry as IntersectionObserverEntry],
    {} as IntersectionObserver,
  );
}

/**
 * O plasma pede WebGL2 (ver canRenderWebgl2Layer). O dublê responde só a
 * "webgl2" justamente para que um teste possa negar essa versão e ainda
 * assim conceder a 1 — que é o aparelho onde a camada não pode montar.
 */
function stubWebgl({ version2 }: { version2: boolean }) {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    ((kind: string) => {
      if (kind === "webgl2") return version2 ? ({} as never) : null;
      return {} as never;
    }) as never,
  );
}

/** Monta as duas fronteiras: onde o plasma começa e onde termina. */
function mountBoundary({ withEnd = false }: { withEnd?: boolean } = {}) {
  const start = document.createElement("section");
  start.id = "recursos";
  document.body.appendChild(start);

  if (withEnd) {
    const end = document.createElement("section");
    end.id = "contato";
    document.body.appendChild(end);
  }
}

/** Dispara o observer como se a fronteira tivesse subido para fora da tela. */
function scrollPastBoundary() {
  fire("recursos", {
    isIntersecting: false,
    boundingClientRect: { top: -400 } as DOMRectReadOnly,
  });
}

/** O caso oposto: a fronteira ainda está por vir, abaixo da dobra. */
function boundaryStillBelow() {
  fire("recursos", {
    isIntersecting: false,
    boundingClientRect: { top: 900 } as DOMRectReadOnly,
  });
}

/** O encerramento entrando ou saindo da tela. */
function finalSectionInView(inView: boolean) {
  fire("contato", { isIntersecting: inView });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("PlasmaBackdrop", () => {
  it("nasce apagado, antes de qualquer rolagem", () => {
    stubReducedMotion();
    const { getByTestId } = render(<PlasmaBackdrop />);

    expect(getByTestId("plasma-backdrop")).toHaveAttribute(
      "data-visible",
      "false",
    );
  });

  it("esconde a camada dos leitores de tela e não intercepta o ponteiro", () => {
    stubReducedMotion();
    const { getByTestId } = render(<PlasmaBackdrop />);

    // `aria-hidden` é o contrato; `pointer-events: none` mora no CSS, que o
    // jsdom não aplica — por isso só o primeiro é verificável aqui.
    expect(getByTestId("plasma-backdrop")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("não monta o shader sob movimento reduzido", async () => {
    stubReducedMotion();
    stubIntersectionObserver();
    stubWebgl({ version2: true });
    mountBoundary();

    const { queryByTestId } = render(<PlasmaBackdrop />);
    await act(async () => {});

    expect(queryByTestId("plasma-shader")).not.toBeInTheDocument();
  });

  it("não monta o shader num aparelho que só tem WebGL1", async () => {
    // O plasma escreve os shaders em `#version 300 es`. Concedendo WebGL1 e
    // negando o 2, a porta precisa recusar — senão a camada montaria e
    // ficaria preta em vez de ausente.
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
    stubIntersectionObserver();
    stubWebgl({ version2: false });
    mountBoundary();

    const { queryByTestId } = render(<PlasmaBackdrop />);
    await act(async () => {});
    act(() => scrollPastBoundary());

    expect(queryByTestId("plasma-shader")).not.toBeInTheDocument();
  });

  it("acende só depois que a fronteira sobe, nunca com ela ainda por vir", async () => {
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
    stubIntersectionObserver();
    stubWebgl({ version2: true });
    mountBoundary();

    const { getByTestId } = render(<PlasmaBackdrop />);
    await act(async () => {});

    // Fora da tela, mas por baixo: é o estado de quem ainda não rolou até
    // lá. `isIntersecting` falso sozinho não pode acender a camada.
    act(() => boundaryStillBelow());
    expect(getByTestId("plasma-backdrop")).toHaveAttribute(
      "data-visible",
      "false",
    );

    act(() => scrollPastBoundary());
    await waitFor(() => {
      expect(getByTestId("plasma-backdrop")).toHaveAttribute(
        "data-visible",
        "true",
      );
    });
    expect(getByTestId("plasma-shader")).toBeInTheDocument();
  });

  it("sai de cena ao chegar no encerramento, e volta ao subir de novo", async () => {
    // O encerramento tem fundo próprio (os quadrados ácidos). Se o plasma
    // continuasse aceso lá, estaria desenhando um shader de tela cheia atrás
    // de uma camada opaca — custo sem imagem.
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
    stubIntersectionObserver();
    stubWebgl({ version2: true });
    mountBoundary({ withEnd: true });

    const { getByTestId } = render(<PlasmaBackdrop />);
    await act(async () => {});

    act(() => scrollPastBoundary());
    await waitFor(() => {
      expect(getByTestId("plasma-backdrop")).toHaveAttribute(
        "data-visible",
        "true",
      );
    });

    act(() => finalSectionInView(true));
    await waitFor(() => {
      expect(getByTestId("plasma-backdrop")).toHaveAttribute(
        "data-visible",
        "false",
      );
    });

    // Rolar de volta para cima devolve o plasma: a fronteira de baixo é um
    // estado, não um interruptor de uma via só.
    act(() => finalSectionInView(false));
    await waitFor(() => {
      expect(getByTestId("plasma-backdrop")).toHaveAttribute(
        "data-visible",
        "true",
      );
    });
  });
});
