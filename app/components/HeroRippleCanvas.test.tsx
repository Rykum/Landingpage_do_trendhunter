import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HeroRippleCanvas, { isWebglAvailable } from "./HeroRippleCanvas";

describe("isWebglAvailable", () => {
  it("reports false when the browser cannot create a WebGL context", () => {
    expect(isWebglAvailable()).toBe(false);
  });
});

describe("HeroRippleCanvas", () => {
  it("renders a decorative canvas without throwing where WebGL is missing", () => {
    expect(() =>
      render(<HeroRippleCanvas revealRadius={180} feather={54} />),
    ).not.toThrow();

    expect(screen.getByTestId("hero-ripple-canvas")).toBeInTheDocument();
  });

  it("never signals readiness without a WebGL context", () => {
    const onReady = vi.fn();
    render(
      <HeroRippleCanvas revealRadius={180} feather={54} onReady={onReady} />,
    );

    expect(onReady).not.toHaveBeenCalled();
  });
});
