import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { PILLARS } from "../site-content";
import PillarOrbit from "./PillarOrbit";

/**
 * Inverso de `stubReducedMotion`: reporta movimento normal, para exercitar
 * o ciclo automático de destaque que só liga fora do modo reduzido.
 */
function stubNormalMotion(): void {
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

beforeEach(() => stubReducedMotion());
afterEach(() => {
  vi.unstubAllGlobals();
  // Sempre volta para timers reais, mesmo que um teste com fake timers
  // tenha falhado antes de restaurá-los — evita vazar estado para os
  // testes seguintes do mesmo arquivo.
  vi.useRealTimers();
});

describe("PillarOrbit", () => {
  it("mantém a âncora usada pelo navbar", () => {
    render(<PillarOrbit />);

    expect(screen.getByTestId("landing-section-recursos")).toHaveAttribute(
      "id",
      "recursos",
    );
  });

  it("mostra os quatro pilares por inteiro, sem esconder nenhum", () => {
    render(<PillarOrbit />);

    PILLARS.items.forEach((pillar) => {
      expect(
        screen.getByRole("heading", { name: pillar.title }),
      ).toBeVisible();
      expect(screen.getByText(pillar.body)).toBeVisible();
    });
  });

  it("não usa tabs nem esconde conteúdo atrás de interação", () => {
    render(<PillarOrbit />);

    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });

  it("esconde a íris decorativa dos leitores de tela", () => {
    const { container } = render(<PillarOrbit />);

    expect(container.querySelector(".pillar-orbit__iris")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("não monta o olho sob movimento reduzido, e a caixa dele segue vazia", async () => {
    // `canRenderLightfall` recusa sob movimento reduzido, então o
    // `import("../EvilEye")` nem chega a ser disparado — o ogl não é
    // baixado. A caixa continua no lugar porque é ela que segura a coluna
    // da esquerda do grid; só não tem canvas dentro.
    const { container } = render(<PillarOrbit />);

    await act(async () => {});

    const slot = container.querySelector(".pillar-orbit__iris");
    expect(slot).not.toBeNull();
    expect(slot).toBeEmptyDOMElement();
    expect(container.querySelector(".evil-eye-container")).toBeNull();
  });

  it("não deixa resquício da íris em SVG que o olho substituiu", () => {
    // O <svg> antigo trazia anéis, estrias e pupila. Se algum voltar junto
    // com o shader, a composição ganha duas íris sobrepostas.
    const { container } = render(<PillarOrbit />);

    expect(container.querySelector(".pillar-orbit__iris-ring")).toBeNull();
    expect(container.querySelector(".pillar-orbit__iris-lash")).toBeNull();
    expect(container.querySelector("svg.pillar-orbit__iris")).toBeNull();
  });

  it("não gira o destaque sob movimento reduzido", () => {
    const { container } = render(<PillarOrbit />);

    expect(container.querySelector(".pillar-orbit")).toHaveAttribute(
      "data-cycling",
      "false",
    );
  });

  it("liga o ciclo automático sob movimento normal", () => {
    stubNormalMotion();
    const { container } = render(<PillarOrbit />);

    expect(container.querySelector(".pillar-orbit")).toHaveAttribute(
      "data-cycling",
      "true",
    );
  });

  it("para o ciclo automático permanentemente após a primeira interação", () => {
    stubNormalMotion();
    vi.useFakeTimers();

    const { container } = render(<PillarOrbit />);
    const items = container.querySelectorAll(".pillar-orbit__item");

    // Pilar 0 começa ativo; engajar o pilar 2 deve trocar o destaque e
    // desligar o ciclo — para sempre, não só até o próximo tick.
    fireEvent.mouseEnter(items[2]);

    expect(container.querySelector(".pillar-orbit")).toHaveAttribute(
      "data-cycling",
      "false",
    );
    expect(items[2]).toHaveAttribute("data-active", "true");

    act(() => {
      // 3 ciclos do intervalo do componente (CYCLE_MS = 6000ms).
      vi.advanceTimersByTime(6000 * 3);
    });

    // Se o `engagedRef` não travasse o intervalo, três ciclos de 6s teriam
    // avançado o destaque de volta para os pilares 0 → 1 → 2 → 0 (ou
    // qualquer outro índice) — o pilar 2 não seguiria ativo.
    expect(items[2]).toHaveAttribute("data-active", "true");
    expect(container.querySelector(".pillar-orbit")).toHaveAttribute(
      "data-cycling",
      "false",
    );
  });
});
