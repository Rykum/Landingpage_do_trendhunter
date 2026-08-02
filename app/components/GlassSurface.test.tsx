import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import GlassSurface from "./GlassSurface";

describe("GlassSurface", () => {
  it("renders its children inside the requested element", () => {
    render(
      <GlassSurface as="section" aria-label="Painel" data-testid="surface">
        <p>Conteúdo</p>
      </GlassSurface>,
    );

    const surface = screen.getByTestId("surface");
    expect(surface.tagName).toBe("SECTION");
    expect(surface).toHaveClass("glass-surface");
    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
  });

  it("stays on the blur fallback when SVG backdrop filters are unsupported", () => {
    vi.stubGlobal("CSS", { supports: vi.fn(() => false) });

    try {
      render(<GlassSurface data-testid="surface">x</GlassSurface>);

      expect(screen.getByTestId("surface")).not.toHaveClass(
        "glass-surface--refracting",
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("does not crash when ResizeObserver is unavailable", () => {
    vi.stubGlobal("CSS", { supports: vi.fn(() => true) });
    vi.stubGlobal("ResizeObserver", undefined);

    try {
      expect(() =>
        render(<GlassSurface data-testid="surface">x</GlassSurface>),
      ).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps the baseline when animation frames cannot be cancelled", () => {
    const requestFrame = vi.fn(() => 1);
    vi.stubGlobal("CSS", { supports: vi.fn(() => true) });
    vi.stubGlobal("requestAnimationFrame", requestFrame);
    vi.stubGlobal("cancelAnimationFrame", undefined);

    try {
      render(<GlassSurface data-testid="surface">x</GlassSurface>);

      expect(requestFrame).not.toHaveBeenCalled();
      expect(screen.getByTestId("surface")).not.toHaveClass(
        "glass-surface--refracting",
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
