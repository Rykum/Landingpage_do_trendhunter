import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { prefersReducedMotion, useGsap } from "./useGsap";

// Rastreiam se os módulos reais foram carregados. Um mock "vazio" não basta:
// sem essas fábricas instrumentadas, o teste não distingue "o gate bloqueou
// o import" de "o import simplesmente ainda não resolveu" — ele passaria
// mesmo com o `if (prefersReducedMotion()) return;` removido do hook.
const gsapFactory = vi.hoisted(() => vi.fn());
const scrollTriggerFactory = vi.hoisted(() => vi.fn());

vi.mock("gsap", () => {
  gsapFactory();
  return { gsap: { registerPlugin: vi.fn() } };
});

vi.mock("gsap/ScrollTrigger", () => {
  scrollTriggerFactory();
  return { ScrollTrigger: {} };
});

function Probe() {
  const bundle = useGsap();
  return <p data-testid="probe">{bundle === null ? "sem gsap" : "com gsap"}</p>;
}

afterEach(() => {
  vi.unstubAllGlobals();
  gsapFactory.mockClear();
  scrollTriggerFactory.mockClear();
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
  it("nunca entrega o gsap sob movimento reduzido", async () => {
    stubReducedMotion();
    render(<Probe />);

    // Dá tempo suficiente para um `import()` disparado indevidamente
    // resolver — se o gate estivesse ausente, as fábricas mockadas teriam
    // sido chamadas dentro dessa janela.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    expect(gsapFactory).not.toHaveBeenCalled();
    expect(scrollTriggerFactory).not.toHaveBeenCalled();
    expect(screen.getByTestId("probe")).toHaveTextContent("sem gsap");
  });
});
