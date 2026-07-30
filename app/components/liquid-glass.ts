export type DisplacementVector = { x: number; y: number };

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function normalizeDisplacementVector(
  x: number,
  y: number,
): DisplacementVector {
  const length = Math.hypot(x, y);
  return length === 0 ? { x: 0, y: 0 } : { x: x / length, y: y / length };
}

export function encodeDisplacementChannel(component: number) {
  return Math.round(128 + clamp(component, -1, 1) * 127);
}

const smoothstep = (value: number) => value * value * (3 - 2 * value);

export function createRoundedRectDisplacementField(
  width: number,
  height: number,
  bezel: number,
): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(width * height * 4);
  const bevelWidth = Math.max(0, bezel);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const left = x;
      const right = width - 1 - x;
      const top = y;
      const bottom = height - 1 - y;
      const nearest = Math.min(left, right, top, bottom);

      let vector: DisplacementVector = { x: 0, y: 0 };
      let strength = 0;

      if (bevelWidth > 0 && nearest < bevelWidth) {
        const horizontal = left <= right ? -1 : 1;
        const vertical = top <= bottom ? -1 : 1;
        const inHorizontalBezel = Math.min(left, right) < bevelWidth;
        const inVerticalBezel = Math.min(top, bottom) < bevelWidth;

        vector =
          inHorizontalBezel && inVerticalBezel
            ? normalizeDisplacementVector(horizontal, vertical)
            : inHorizontalBezel
              ? { x: horizontal, y: 0 }
              : { x: 0, y: vertical };
        strength = 1 - smoothstep(clamp(nearest / bevelWidth, 0, 1));
      }

      pixels[offset] = encodeDisplacementChannel(vector.x * strength);
      pixels[offset + 1] = encodeDisplacementChannel(vector.y * strength);
      pixels[offset + 2] = 128;
      pixels[offset + 3] = 255;
    }
  }

  return pixels;
}
