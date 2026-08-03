import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../test/reduced-motion";
import Page from "./page";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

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
