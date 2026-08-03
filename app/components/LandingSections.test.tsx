import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../test/reduced-motion";
import LandingSections from "./LandingSections";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

/**
 * Ordem narrativa da página. Cada task de seção acrescenta seu testid aqui;
 * o conteúdo de cada uma é coberto pelo teste do próprio componente.
 */
const NARRATIVE_ORDER = [
  "section-vigilia",
  "landing-section-problema",
  "section-alerta",
  "landing-section-recursos",
  "landing-section-como",
  "section-prova",
  "section-duvidas",
  "landing-section-contato",
  "site-footer",
];

describe("LandingSections", () => {
  it("apresenta as seções na ordem da narrativa", () => {
    const { container } = render(<LandingSections />);

    const rendered = Array.from(
      container.querySelectorAll<HTMLElement>("[data-testid]"),
    )
      .map((node) => node.dataset.testid)
      .filter((id): id is string => NARRATIVE_ORDER.includes(id ?? ""));

    expect(rendered).toEqual(NARRATIVE_ORDER);
  });

  it("mantém as âncoras usadas pelo navbar", () => {
    render(<LandingSections />);

    expect(screen.getByTestId("landing-section-problema")).toHaveAttribute(
      "id",
      "problema",
    );
    expect(screen.getByTestId("landing-section-recursos")).toHaveAttribute(
      "id",
      "recursos",
    );
    expect(screen.getByTestId("landing-section-como")).toHaveAttribute(
      "id",
      "como",
    );
  });
});
