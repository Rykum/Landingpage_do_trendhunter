import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { ALERT } from "../site-content";
import AlertShowcase from "./AlertShowcase";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("AlertShowcase", () => {
  it("apresenta os três estágios da entrega em ordem", () => {
    render(<AlertShowcase />);

    const stages = screen.getAllByRole("listitem", { name: /estágio/i });
    expect(stages).toHaveLength(3);
    expect(stages[0]).toHaveTextContent(ALERT.stages[0].title);
    expect(stages[2]).toHaveTextContent(ALERT.stages[2].title);
  });

  it("lista as fontes monitoradas", () => {
    const { container } = render(<AlertShowcase />);

    // Escopado à lista de fontes: "YouTube" também aparece no card de
    // exemplo (ALERT.sample.platform), então uma busca global por texto
    // encontraria as duas ocorrências.
    const sourcesList = container.querySelector(".alert-showcase__sources");
    expect(sourcesList).not.toBeNull();

    ALERT.sources.forEach((source) => {
      expect(within(sourcesList as HTMLElement).getByText(source)).toBeVisible();
    });
  });

  it("mostra o alerta completo sem depender de scroll", () => {
    render(<AlertShowcase />);

    expect(screen.getByText(ALERT.sample.headline)).toBeVisible();
    expect(screen.getByText(ALERT.sample.topic)).toBeVisible();
  });

  it("não pina nada quando não há animação disponível", () => {
    const { container } = render(<AlertShowcase />);

    expect(container.querySelector(".alert-showcase")).toHaveAttribute(
      "data-motion",
      "static",
    );
  });
});
