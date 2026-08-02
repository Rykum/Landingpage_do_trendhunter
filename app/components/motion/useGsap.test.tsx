import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { prefersReducedMotion, useGsap } from "./useGsap";

function Probe() {
  const bundle = useGsap();
  return <p data-testid="probe">{bundle === null ? "sem gsap" : "com gsap"}</p>;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("prefersReducedMotion", () => {
  it("acompanha a media query do sistema", () => {
    stubReducedMotion();
    expect(prefersReducedMotion()).toBe(true);
  });

  it("assume movimento reduzido quando matchMedia não existe", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(prefersReducedMotion()).toBe(true);
  });
});

describe("useGsap", () => {
  it("nunca entrega o gsap sob movimento reduzido", () => {
    stubReducedMotion();
    render(<Probe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("sem gsap");
  });
});
