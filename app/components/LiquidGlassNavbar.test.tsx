import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import LiquidGlassNavbar from "./LiquidGlassNavbar";

describe("LiquidGlassNavbar", () => {
  it("renders an accessible landmark with landing anchors and a contact CTA", () => {
    render(<LiquidGlassNavbar />);

    expect(
      screen.getByRole("navigation", { name: "Navegação principal" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Visão" })).toHaveAttribute("href", "#vision");
    expect(screen.getByRole("link", { name: "Recursos" })).toHaveAttribute("href", "#features");
    expect(screen.getByRole("link", { name: "Experiência" })).toHaveAttribute("href", "#experience");
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "#contact");
    expect(screen.getByRole("link", { name: "Começar agora" })).toHaveAttribute(
      "href",
      "#contact",
    );
  });

  it("keeps the baseline when animation frames cannot be cancelled", () => {
    const requestFrame = vi.fn(() => 1);
    vi.stubGlobal("CSS", { supports: vi.fn(() => true) });
    vi.stubGlobal("requestAnimationFrame", requestFrame);
    vi.stubGlobal("cancelAnimationFrame", undefined);

    try {
      render(<LiquidGlassNavbar />);

      expect(requestFrame).not.toHaveBeenCalled();
      expect(screen.getByTestId("liquid-glass-navbar")).not.toHaveClass(
        "liquid-glass-navbar__capsule--refracting",
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
