import { describe, expect, it } from "vitest";
import { easeTo, relativePoint } from "./hero-motion";

describe("relativePoint", () => {
  const rect = {
    left: 100,
    top: 50,
    right: 500,
    bottom: 250,
    width: 400,
    height: 200,
    x: 100,
    y: 50,
    toJSON: () => ({}),
  } as DOMRect;

  it("returns coordinates relative to the hero", () => {
    expect(relativePoint(260, 140, rect)).toEqual({ x: 160, y: 90 });
  });

  it("clamps coordinates to the hero bounds", () => {
    expect(relativePoint(20, 400, rect)).toEqual({ x: 0, y: 200 });
  });
});

describe("easeTo", () => {
  it("moves by the requested fraction", () => {
    expect(easeTo(20, 100, 0.2)).toBe(36);
  });

  it("returns the target when the amount is one", () => {
    expect(easeTo(20, 100, 1)).toBe(100);
  });
});
