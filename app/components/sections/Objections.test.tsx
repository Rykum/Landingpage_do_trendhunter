import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { OBJECTIONS } from "../site-content";
import Objections from "./Objections";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("Objections", () => {
  it("mostra pergunta e resposta juntas, sem acordeão", () => {
    render(<Objections />);

    OBJECTIONS.items.forEach((item) => {
      expect(screen.getByText(item.question)).toBeVisible();
      expect(screen.getByText(item.answer)).toBeVisible();
    });

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("omite a objeção de preço enquanto não houver preço definido", () => {
    render(<Objections />);

    expect(OBJECTIONS.pricing).toBeNull();
    expect(screen.queryByText(/quanto custa/i)).not.toBeInTheDocument();
  });

  it("usa lista de definição para ligar cada resposta à sua pergunta", () => {
    const { container } = render(<Objections />);

    expect(container.querySelectorAll(".objections__pair")).toHaveLength(
      OBJECTIONS.items.length,
    );
  });
});
