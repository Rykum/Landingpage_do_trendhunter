import { describe, expect, it, vi } from "vitest";
import {
  createDisplacementMapDataUrl,
  createRoundedRectDisplacementField,
  encodeDisplacementChannel,
  getDisplacementMapSize,
  normalizeDisplacementVector,
} from "./liquid-glass";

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

describe("createRoundedRectDisplacementField", () => {
  it("keeps the flat center neutral and moves the left bezel horizontally", () => {
    const pixels = createRoundedRectDisplacementField(20, 12, 4);
    const center = (6 * 20 + 10) * 4;
    const leftBezel = (6 * 20 + 1) * 4;

    expect([...pixels.slice(center, center + 4)]).toEqual([128, 128, 128, 255]);
    expect(pixels[leftBezel]).not.toBe(128);
    expect(pixels[leftBezel + 1]).toBe(128);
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

describe("createDisplacementMapDataUrl", () => {
  it("returns null when ImageData throws during canvas rasterization", () => {
    const context = { putImageData: vi.fn() } as unknown as CanvasRenderingContext2D;
    const canvas = {
      getContext: vi.fn(() => context),
      toDataURL: vi.fn(() => "data:image/png;base64,test"),
    } as unknown as HTMLCanvasElement;
    const createElement = vi
      .spyOn(document, "createElement")
      .mockImplementation(() => canvas);

    vi.stubGlobal(
      "ImageData",
      class {
        constructor() {
          throw new Error("ImageData unavailable");
        }
      },
    );

    try {
      expect(createDisplacementMapDataUrl(320, 56, 8)).toBeNull();
    } finally {
      createElement.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});
