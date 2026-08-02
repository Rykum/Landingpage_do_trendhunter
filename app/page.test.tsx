import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page from "./page";

describe("Page", () => {
  it("composes the navbar, the hero and every product section", () => {
    render(<Page />);

    expect(screen.getByTestId("liquid-glass-navbar")).toBeInTheDocument();
    expect(screen.getByTestId("circular-reveal-hero")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-problema")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-recursos")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-como")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-contato")).toBeInTheDocument();
  });

  it("keeps a single level-one heading for the page", () => {
    render(<Page />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});
