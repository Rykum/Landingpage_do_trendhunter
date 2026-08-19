import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CircularRevealHero from "./CircularRevealHero";

let frame: FrameRequestCallback | undefined;
let prefersReducedMotion = false;

beforeEach(() => {
  frame = undefined;
  prefersReducedMotion = false;
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      frame = callback;
      return 1;
    }),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: prefersReducedMotion,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
});

afterEach(() => vi.useRealTimers());

describe("CircularRevealHero", () => {
  it("updates the reveal position and radius for a mouse pointer", () => {
    prefersReducedMotion = true;
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 50,
      right: 900,
      bottom: 650,
      width: 800,
      height: 600,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    fireEvent.pointerEnter(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    fireEvent.pointerMove(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    act(() => frame?.(16));

    expect(hero.style.getPropertyValue("--reveal-x")).toBe("180px");
    expect(hero.style.getPropertyValue("--reveal-y")).toBe("140px");
    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("180px");

    fireEvent.pointerLeave(hero, { pointerType: "mouse" });
    act(() => frame?.(32));
    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("0px");
  });

  it("marks both image layers as decorative", () => {
    render(<CircularRevealHero />);
    expect(screen.getAllByRole("presentation")).toHaveLength(2);
  });

  it("opens the reveal at a touch point", () => {
    prefersReducedMotion = true;
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(hero, {
      clientX: 420,
      clientY: 260,
      pointerType: "touch",
    });
    act(() => frame?.(16));

    expect(hero.style.getPropertyValue("--reveal-x")).toBe("420px");
    expect(hero.style.getPropertyValue("--reveal-y")).toBe("260px");
    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("180px");
  });

  it("moves directly to a new mouse point when reduced motion is preferred", () => {
    prefersReducedMotion = true;
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 50,
      right: 900,
      bottom: 650,
      width: 800,
      height: 600,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    fireEvent.pointerEnter(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    fireEvent.pointerMove(hero, {
      clientX: 480,
      clientY: 290,
      pointerType: "mouse",
    });
    act(() => frame?.(16));

    expect(hero.style.getPropertyValue("--reveal-x")).toBe("380px");
    expect(hero.style.getPropertyValue("--reveal-y")).toBe("240px");
  });

  it("eases toward a new mouse point when motion is not reduced", () => {
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 50,
      right: 900,
      bottom: 650,
      width: 800,
      height: 600,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    fireEvent.pointerEnter(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    fireEvent.pointerMove(hero, {
      clientX: 480,
      clientY: 290,
      pointerType: "mouse",
    });
    act(() => frame?.(16));

    expect(hero.style.getPropertyValue("--reveal-x")).toBe("212px");
    expect(hero.style.getPropertyValue("--reveal-y")).toBe("156px");
  });

  it("only schedules animation frames while a reveal update is pending", () => {
    prefersReducedMotion = true;
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");
    const requestFrame = vi.mocked(requestAnimationFrame);

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    expect(requestFrame).not.toHaveBeenCalled();

    fireEvent.pointerEnter(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    expect(requestFrame).toHaveBeenCalledTimes(1);

    act(() => frame?.(16));
    expect(requestFrame).toHaveBeenCalledTimes(1);
  });

  it("keeps a mouse reveal open after a preceding touch timer expires", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    prefersReducedMotion = true;
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(hero, {
      clientX: 420,
      clientY: 260,
      pointerType: "touch",
    });
    act(() => frame?.(16));

    fireEvent.pointerEnter(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    act(() => frame?.(32));
    act(() => vi.advanceTimersByTime(720));
    act(() => frame?.(48));

    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("180px");
  });

  it("closes a touch reveal after the temporary visibility period", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    prefersReducedMotion = true;
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(hero, {
      clientX: 420,
      clientY: 260,
      pointerType: "touch",
    });
    act(() => frame?.(16));
    act(() => vi.advanceTimersByTime(720));
    act(() => frame?.(32));

    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("0px");
  });
});

describe("CircularRevealHero glass panel", () => {
  it("announces the product promise as the page heading", () => {
    render(<CircularRevealHero />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Pare de correr atrás da informação/,
      }),
    ).toBeInTheDocument();
  });

  it("sends the primary CTA to WhatsApp and the secondary one to the app", () => {
    render(<CircularRevealHero />);

    expect(
      screen.getByRole("link", { name: /Falar no WhatsApp/ }),
    ).toHaveAttribute("href", "https://wa.me/5545999785734");
    expect(
      screen.getByRole("link", { name: /Ver o Trend Hunter/ }),
    ).toHaveAttribute("href", "https://trend-hunter-seven.vercel.app");
  });

  it("stays on the CSS reveal where WebGL is unavailable", () => {
    render(<CircularRevealHero />);

    expect(screen.getByTestId("circular-reveal-hero")).toHaveAttribute(
      "data-mode",
      "css",
    );
  });

  it("não baixa o shader de ondas onde o canvas não pode rodar", async () => {
    // Sem WebGL (ou sob movimento reduzido) o `import("./RippleDistortion")`
    // nem chega a ser disparado: o `ogl` fica fora da aba de rede e a hero
    // segue com a revelação em CSS, que é o caminho de sempre.
    const { container } = render(<CircularRevealHero />);
    await act(async () => {});

    expect(container.querySelector(".ripple-distortion")).toBeNull();
    expect(container.querySelector(".hero-image--reveal")).not.toBeNull();
  });

  it("mantém as duas imagens da hero, que a revelação precisa", () => {
    // O RippleDistortion do registro é de imagem única; a segunda textura e
    // a máscara circular foram acrescentadas para cá. Se as camadas CSS
    // sumirem, some junto o caminho sem WebGL.
    const { container } = render(<CircularRevealHero />);

    expect(container.querySelector(".hero-image--base")).not.toBeNull();
    expect(container.querySelector(".hero-image--reveal")).not.toBeNull();
  });
});
