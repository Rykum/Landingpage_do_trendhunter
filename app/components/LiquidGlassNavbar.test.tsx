import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LiquidGlassNavbar from "./LiquidGlassNavbar";

describe("LiquidGlassNavbar", () => {
  it("renders an accessible landmark carrying the Trend Hunter brand", () => {
    render(<LiquidGlassNavbar />);

    expect(
      screen.getByRole("navigation", { name: "Navegação principal" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "TREND HUNTER" }),
    ).toHaveAttribute("href", "#top");
  });

  it("anchors every section link to a section on the page", () => {
    render(<LiquidGlassNavbar />);

    expect(screen.getByRole("link", { name: "Problema" })).toHaveAttribute(
      "href",
      "#problema",
    );
    expect(screen.getByRole("link", { name: "Recursos" })).toHaveAttribute(
      "href",
      "#recursos",
    );
    expect(
      screen.getByRole("link", { name: "Como funciona" }),
    ).toHaveAttribute("href", "#como");
  });

  it("points the navbar CTA straight at WhatsApp", () => {
    render(<LiquidGlassNavbar />);

    expect(screen.getByRole("link", { name: "Falar agora" })).toHaveAttribute(
      "href",
      "https://wa.me/5545999785734",
    );
  });
});
