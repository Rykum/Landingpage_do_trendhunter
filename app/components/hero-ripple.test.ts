import { describe, expect, it } from "vitest";
import {
  advanceRipples,
  createRippleState,
  glslFloat,
  MAX_SOURCES,
  rippleAmplitude,
  SPAWN_DISTANCE,
  totalAmplitude,
} from "./hero-ripple";

describe("glslFloat", () => {
  it("gives whole numbers the decimal point GLSL requires", () => {
    expect(glslFloat(62)).toBe("62.0");
    expect(glslFloat(9)).toBe("9.0");
  });

  it("leaves fractional values alone", () => {
    expect(glslFloat(7.5)).toBe("7.5");
    expect(glslFloat(0.01)).toBe("0.01");
  });
});

describe("advanceRipples", () => {
  it("treats the first sample as a reference, not as a wave", () => {
    const state = createRippleState();

    expect(advanceRipples(state, 100, 100, 0)).toBe(false);
    expect(state.count).toBe(0);
  });

  it("does not spawn before the pointer travels the spawn distance", () => {
    const state = createRippleState();
    advanceRipples(state, 100, 100, 0);

    expect(advanceRipples(state, 100 + SPAWN_DISTANCE - 1, 100, 16)).toBe(false);
    expect(state.count).toBe(0);
  });

  it("spawns exactly one source when the pointer crosses the spawn distance", () => {
    const state = createRippleState();
    advanceRipples(state, 100, 100, 0);

    expect(advanceRipples(state, 100 + SPAWN_DISTANCE, 100, 16)).toBe(true);
    expect(state.count).toBe(1);
    expect(state.sources[0].x).toBe(100 + SPAWN_DISTANCE);
  });

  it("gives faster pointer movement a stronger wave", () => {
    const slow = createRippleState();
    advanceRipples(slow, 0, 0, 0);
    advanceRipples(slow, SPAWN_DISTANCE, 0, 400);

    const fast = createRippleState();
    advanceRipples(fast, 0, 0, 0);
    advanceRipples(fast, SPAWN_DISTANCE, 0, 16);

    expect(fast.sources[0].strength).toBeGreaterThan(slow.sources[0].strength);
  });

  it("saturates strength at one", () => {
    const state = createRippleState();
    advanceRipples(state, 0, 0, 0);
    advanceRipples(state, 4000, 0, 1);

    expect(state.sources[0].strength).toBe(1);
  });

  it("recycles the oldest source once the buffer is full", () => {
    const state = createRippleState();
    advanceRipples(state, 0, 0, 0);

    for (let i = 1; i <= MAX_SOURCES + 1; i += 1) {
      advanceRipples(state, i * SPAWN_DISTANCE, 0, i * 16);
    }

    expect(state.count).toBe(MAX_SOURCES);
    expect(state.sources).toHaveLength(MAX_SOURCES);
    // A primeira fonte foi sobrescrita pela mais recente.
    expect(state.sources[0].x).toBe((MAX_SOURCES + 1) * SPAWN_DISTANCE);
  });
});

describe("rippleAmplitude", () => {
  it("is strongest at the source the instant it is born", () => {
    expect(rippleAmplitude(0, 0)).toBeCloseTo(1, 6);
  });

  it("decays monotonically with age", () => {
    let previous = Infinity;
    for (let age = 0; age <= 2; age += 0.25) {
      const value = rippleAmplitude(0.1, age);
      expect(value).toBeLessThan(previous);
      previous = value;
    }
  });

  it("decays with distance from the source", () => {
    expect(rippleAmplitude(0.3, 0)).toBeLessThan(rippleAmplitude(0.05, 0));
  });
});

describe("totalAmplitude", () => {
  it("is zero without sources", () => {
    expect(totalAmplitude(createRippleState(), 0)).toBe(0);
  });

  it("fades to nothing long after the last source", () => {
    const state = createRippleState();
    advanceRipples(state, 0, 0, 0);
    advanceRipples(state, SPAWN_DISTANCE, 0, 16);

    expect(totalAmplitude(state, 0.016)).toBeGreaterThan(0);
    expect(totalAmplitude(state, 20)).toBeLessThan(0.001);
  });
});
