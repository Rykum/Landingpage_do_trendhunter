import { afterEach, describe, expect, it, vi } from "vitest";
import { canRenderCrystal, canRenderLightfall } from "./webgl-support";

afterEach(() => vi.unstubAllGlobals());

function stubEnvironment(options: {
  reduce: boolean;
  width: number;
  cores: number;
  webgl: boolean;
}) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: options.reduce && query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  vi.stubGlobal("innerWidth", options.width);
  vi.stubGlobal("navigator", { hardwareConcurrency: options.cores });
  vi.stubGlobal("document", {
    createElement: () => ({
      getContext: () => (options.webgl ? {} : null),
    }),
  });
}

describe("canRenderCrystal", () => {
  it("aceita um desktop capaz", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: true });
    expect(canRenderCrystal()).toBe(true);
  });

  it("recusa sob movimento reduzido", () => {
    stubEnvironment({ reduce: true, width: 1440, cores: 8, webgl: true });
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa em tela estreita", () => {
    stubEnvironment({ reduce: false, width: 900, cores: 8, webgl: true });
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa em máquina de poucos núcleos", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 2, webgl: true });
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa sem WebGL", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: false });
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa sem navigator", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: true });
    vi.stubGlobal("navigator", undefined);
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa sem matchMedia (ou não-função)", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: true });
    vi.stubGlobal("matchMedia", undefined);
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa sem window (caminho de servidor)", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: true });
    vi.stubGlobal("window", undefined);
    expect(canRenderCrystal()).toBe(false);
  });
});

describe("canRenderLightfall", () => {
  // A diferença deliberada em relação ao cristal: o fundo de raios não tem
  // porta de largura nem de núcleos. Estes dois testes são a prova de que
  // isso é decisão registrada, e não esquecimento — se alguém acrescentar
  // uma dessas portas, eles falham.
  it("aceita um celular estreito", () => {
    stubEnvironment({ reduce: false, width: 390, cores: 8, webgl: true });
    expect(canRenderLightfall()).toBe(true);
  });

  it("aceita uma máquina de poucos núcleos", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 2, webgl: true });
    expect(canRenderLightfall()).toBe(true);
  });

  it("recusa sob movimento reduzido", () => {
    stubEnvironment({ reduce: true, width: 1440, cores: 8, webgl: true });
    expect(canRenderLightfall()).toBe(false);
  });

  it("recusa sem WebGL", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: false });
    expect(canRenderLightfall()).toBe(false);
  });

  it("recusa sem matchMedia (ou não-função)", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: true });
    vi.stubGlobal("matchMedia", undefined);
    expect(canRenderLightfall()).toBe(false);
  });

  it("recusa sem window (caminho de servidor)", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: true });
    vi.stubGlobal("window", undefined);
    expect(canRenderLightfall()).toBe(false);
  });
});
