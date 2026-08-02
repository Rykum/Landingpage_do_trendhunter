import { describe, expect, it, vi } from "vitest";
import {
  buildRefractionLut,
  convexSquircle,
  createGlassMaps,
  encodeDisplacementChannel,
  getDisplacementMapSize,
  normalizeDisplacementVector,
  refractionMagnitude,
  roundedRectGradient,
  roundedRectSdf,
} from "./liquid-glass";

describe("convexSquircle", () => {
  it("anchors the profile at both ends", () => {
    expect(convexSquircle(0)).toBeCloseTo(0, 6);
    expect(convexSquircle(1)).toBeCloseTo(1, 6);
  });

  it("rises monotonically across the bezel", () => {
    let previous = -1;
    for (let i = 0; i <= 20; i += 1) {
      const value = convexSquircle(i / 20);
      expect(value).toBeGreaterThan(previous);
      previous = value;
    }
  });

  it("stays above the circular profile, giving the softer Apple shoulder", () => {
    const circular = Math.sqrt(1 - (1 - 0.25) ** 2);
    expect(convexSquircle(0.25)).toBeGreaterThan(circular);
  });

  it("clamps input outside the unit range", () => {
    expect(convexSquircle(-3)).toBe(convexSquircle(0));
    expect(convexSquircle(3)).toBe(convexSquircle(1));
  });
});

describe("roundedRectSdf", () => {
  it("is negative at the center", () => {
    expect(roundedRectSdf(0, 0, 50, 20, 10)).toBeLessThan(0);
  });

  it("is zero on a flat edge", () => {
    expect(roundedRectSdf(50, 0, 50, 20, 10)).toBeCloseTo(0, 6);
  });

  it("is positive outside the shape", () => {
    expect(roundedRectSdf(80, 0, 50, 20, 10)).toBeCloseTo(30, 6);
  });

  it("rounds the corner instead of cutting it square", () => {
    // O canto exato do retângulo fica fora da forma arredondada.
    expect(roundedRectSdf(50, 20, 50, 20, 10)).toBeGreaterThan(0);
  });
});

describe("roundedRectGradient", () => {
  it("points outward through the right edge", () => {
    const gradient = roundedRectGradient(45, 0, 50, 20, 10);
    expect(gradient.x).toBeCloseTo(1, 3);
    expect(gradient.y).toBeCloseTo(0, 3);
  });

  it("points outward through the top edge", () => {
    const gradient = roundedRectGradient(0, -15, 50, 20, 10);
    expect(gradient.x).toBeCloseTo(0, 3);
    expect(gradient.y).toBeCloseTo(-1, 3);
  });

  it("points diagonally in the corner", () => {
    const gradient = roundedRectGradient(45, 15, 50, 20, 10);
    expect(gradient.x).toBeGreaterThan(0.3);
    expect(gradient.y).toBeGreaterThan(0.3);
  });
});

describe("refractionMagnitude", () => {
  it("does not bend light where the surface is flat", () => {
    expect(refractionMagnitude(1)).toBeCloseTo(0, 4);
  });

  it("bends hardest at the rim", () => {
    expect(refractionMagnitude(0.02)).toBeGreaterThan(refractionMagnitude(0.5));
    expect(refractionMagnitude(0.5)).toBeGreaterThan(refractionMagnitude(0.9));
  });

  it("bends less as the index of refraction approaches air", () => {
    expect(refractionMagnitude(0.3, 1.05)).toBeLessThan(refractionMagnitude(0.3, 1.9));
  });
});

describe("buildRefractionLut", () => {
  it("produces one finite sample per slot, decreasing inward", () => {
    const lut = buildRefractionLut(16);

    expect(lut).toHaveLength(16);
    for (const value of lut) {
      expect(Number.isFinite(value)).toBe(true);
    }
    expect(lut[0]).toBeGreaterThan(lut[15]);
  });
});

describe("encodeDisplacementChannel", () => {
  it("uses 128 as neutral displacement", () => {
    expect(encodeDisplacementChannel(0)).toBe(128);
  });

  it("clamps signed normalized values", () => {
    expect(encodeDisplacementChannel(-2)).toBe(1);
    expect(encodeDisplacementChannel(1)).toBe(255);
  });
});

describe("normalizeDisplacementVector", () => {
  it("keeps the zero vector neutral", () => {
    expect(normalizeDisplacementVector(0, 0)).toEqual({ x: 0, y: 0 });
  });

  it("normalizes a diagonal vector", () => {
    expect(normalizeDisplacementVector(3, 4)).toEqual({ x: 0.6, y: 0.8 });
  });
});

describe("getDisplacementMapSize", () => {
  it("keeps compact dimensions unchanged", () => {
    expect(getDisplacementMapSize(320, 56)).toEqual({ width: 320, height: 56 });
  });

  it("caps oversized widths while preserving aspect ratio", () => {
    expect(getDisplacementMapSize(1600, 100)).toEqual({ width: 640, height: 40 });
  });
});

describe("createGlassMaps", () => {
  it("returns empty maps but keeps the geometric scale when rasterization fails", () => {
    const canvas = {
      getContext: vi.fn(() => null),
    } as unknown as HTMLCanvasElement;
    const createElement = vi
      .spyOn(document, "createElement")
      .mockImplementation(() => canvas);

    try {
      const maps = createGlassMaps(320, 56, { bezel: 8, radius: 28 });

      expect(maps.displacement).toBeNull();
      expect(maps.specular).toBeNull();
      // `scale` é geometria pura — sai da LUT e da espessura do bisel, sem
      // depender de canvas. Continua válido mesmo sem conseguir rasterizar.
      expect(maps.scale).toBeGreaterThan(0);
    } finally {
      createElement.mockRestore();
    }
  });

  it("scales the displacement with the bezel thickness", () => {
    const thin = createGlassMaps(320, 56, { bezel: 4, radius: 28 });
    const thick = createGlassMaps(320, 56, { bezel: 16, radius: 28 });

    expect(thick.scale).toBeGreaterThan(thin.scale);
  });
});
