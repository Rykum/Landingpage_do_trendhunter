import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { HOW } from "../site-content";
import SignalRoute from "./SignalRoute";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("SignalRoute", () => {
  it("mantém a âncora usada pelo navbar", () => {
    render(<SignalRoute />);

    expect(screen.getByTestId("landing-section-como")).toHaveAttribute(
      "id",
      "como",
    );
  });

  it("percorre os três passos na ordem", () => {
    render(<SignalRoute />);

    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(3);
    expect(steps[0]).toHaveTextContent(HOW.steps[0].title);
    expect(steps[2]).toHaveTextContent(HOW.steps[2].title);
  });

  it("usa lista ordenada para preservar a sequência sem depender de estilo", () => {
    const { container } = render(<SignalRoute />);

    expect(container.querySelector("ol.signal-route__track")).toBeInTheDocument();
  });

  it("esconde os numerais decorativos dos leitores de tela", () => {
    const { container } = render(<SignalRoute />);

    container
      .querySelectorAll(".signal-route__numeral")
      .forEach((numeral) => expect(numeral).toHaveAttribute("aria-hidden", "true"));
  });
});
