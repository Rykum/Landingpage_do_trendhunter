import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page from "./page";

describe("Page", () => {
  it("renders navigation, the reveal hero and four landing sections", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false })));

    render(<Page />);

    expect(screen.getByTestId("liquid-glass-navbar")).toBeInTheDocument();
    expect(screen.getByTestId("circular-reveal-hero")).toHaveAttribute(
      "id",
      "top",
    );
    expect(screen.getByTestId("circular-reveal-hero")).toHaveAttribute(
      "aria-label",
      "Trend Hunter",
    );
    expect(screen.getByTestId("landing-section-problema")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-recursos")).toBeInTheDocument();
    expect(
      screen.getByTestId("landing-section-como"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-contato")).toBeInTheDocument();
  });
});
