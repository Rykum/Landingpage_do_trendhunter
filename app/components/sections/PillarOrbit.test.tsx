import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { PILLARS } from "../site-content";
import PillarOrbit from "./PillarOrbit";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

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

  it("não gira o destaque sob movimento reduzido", () => {
    const { container } = render(<PillarOrbit />);

    expect(container.querySelector(".pillar-orbit")).toHaveAttribute(
      "data-cycling",
      "false",
    );
  });
});
