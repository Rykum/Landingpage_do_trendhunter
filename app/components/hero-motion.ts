export type RevealPoint = {
  x: number;
  y: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function relativePoint(
  clientX: number,
  clientY: number,
  rect: DOMRect,
): RevealPoint {
  return {
    x: clamp(clientX - rect.left, 0, rect.width),
    y: clamp(clientY - rect.top, 0, rect.height),
  };
}

export function easeTo(current: number, target: number, amount: number) {
  return current + (target - current) * amount;
}
