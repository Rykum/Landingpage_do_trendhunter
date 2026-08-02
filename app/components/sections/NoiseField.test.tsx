import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { PROBLEM } from "../site-content";
import NoiseField from "./NoiseField";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("NoiseField", () => {
  it("mantém a âncora usada pelo navbar", () => {
    render(<NoiseField />);

    expect(screen.getByTestId("landing-section-problema")).toHaveAttribute(
      "id",
      "problema",
    );
  });

  it("mostra cada dor pareada com o ganho correspondente", () => {
    render(<NoiseField />);

    const pairs = screen.getAllByRole("listitem");
    expect(pairs).toHaveLength(PROBLEM.before.items.length);

    pairs.forEach((pair, index) => {
      expect(within(pair).getByText(PROBLEM.before.items[index])).toBeVisible();
      expect(within(pair).getByText(PROBLEM.after.items[index])).toBeVisible();
    });
  });

  it("rotula os dois estados por texto, não só por cor", () => {
    render(<NoiseField />);

    expect(screen.getAllByText(PROBLEM.before.title)).not.toHaveLength(0);
    expect(screen.getAllByText(PROBLEM.after.title)).not.toHaveLength(0);
  });

  it("entrega o estado final quando não há animação disponível", () => {
    const { container } = render(<NoiseField />);

    expect(container.querySelector(".noise-field")).toHaveAttribute(
      "data-motion",
      "static",
    );
  });
});
