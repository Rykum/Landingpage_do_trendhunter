export type DisplacementVector = { x: number; y: number };

export type GlassMapOptions = {
  bezel: number;
  radius: number;
  ior?: number;
  specularPower?: number;
  specularStrength?: number;
};

export type GlassMaps = {
  displacement: string | null;
  specular: string | null;
  scale: number;
};

export const IOR = 1.5;

const MAX_MAP_WIDTH = 640;
const LUT_SAMPLES = 128;
const DERIVATIVE_DELTA = 0.001;
const GRADIENT_DELTA = 0.5;
const DEFAULT_SPECULAR_POWER = 6;
const DEFAULT_SPECULAR_STRENGTH = 0.85;

// Luz fixa no canto superior esquerdo, a convenção de vidro de interface.
const LIGHT_X = -Math.SQRT1_2;
const LIGHT_Y = -Math.SQRT1_2;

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

/**
 * Perfil de superfície da Apple: y = ⁴√(1 - (1 - x)⁴).
 * `x` é a distância normalizada da borda (0) para o interior do bisel (1).
 * Mantém transição suave quando a forma é esticada, ao contrário do perfil circular.
 */
export function convexSquircle(x: number): number {
  const t = clamp(x, 0, 1);
  return (1 - (1 - t) ** 4) ** 0.25;
}

/** Negativo dentro da forma, zero na borda, positivo fora. */
export function roundedRectSdf(
  px: number,
  py: number,
  halfWidth: number,
  halfHeight: number,
  radius: number,
): number {
  const r = Math.min(radius, halfWidth, halfHeight);
  const qx = Math.abs(px) - halfWidth + r;
  const qy = Math.abs(py) - halfHeight + r;

  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r
  );
}

/**
 * Gradiente numérico do SDF, apontando para fora da forma.
 * Vale igualmente em arestas retas e em cantos arredondados.
 */
export function roundedRectGradient(
  px: number,
  py: number,
  halfWidth: number,
  halfHeight: number,
  radius: number,
): DisplacementVector {
  const dx =
    roundedRectSdf(px + GRADIENT_DELTA, py, halfWidth, halfHeight, radius) -
    roundedRectSdf(px - GRADIENT_DELTA, py, halfWidth, halfHeight, radius);
  const dy =
    roundedRectSdf(px, py + GRADIENT_DELTA, halfWidth, halfHeight, radius) -
    roundedRectSdf(px, py - GRADIENT_DELTA, halfWidth, halfHeight, radius);

  return normalizeDisplacementVector(dx, dy);
}

/**
 * Deslocamento lateral por Snell, em unidades de espessura do vidro.
 * `t` é a distância normalizada da borda (0) ao limite interno do bisel (1).
 */
export function refractionMagnitude(t: number, ior: number = IOR): number {
  const x = clamp(t, 0, 1);
  const y1 = convexSquircle(x - DERIVATIVE_DELTA);
  const y2 = convexSquircle(x + DERIVATIVE_DELTA);
  const slope = (y2 - y1) / (2 * DERIVATIVE_DELTA);

  const theta1 = Math.atan(slope);
  const theta2 = Math.asin(clamp(Math.sin(theta1) / ior, -1, 1));

  return Math.tan(theta1 - theta2);
}

/**
 * A magnitude depende só de `t`, então é resolvida uma vez e consultada por pixel.
 * É a otimização descrita no artigo: pré-calcular por raio e rotacionar em z.
 */
export function buildRefractionLut(
  samples: number = LUT_SAMPLES,
  ior: number = IOR,
): Float32Array {
  const lut = new Float32Array(samples);

  for (let i = 0; i < samples; i += 1) {
    lut[i] = refractionMagnitude((i + 0.5) / samples, ior);
  }

  return lut;
}

export function getDisplacementMapSize(width: number, height: number) {
  const ratio = Math.min(1, MAX_MAP_WIDTH / Math.max(1, width));
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

type FieldPair = {
  refraction: Uint8ClampedArray;
  specular: Uint8ClampedArray;
};

function createFields(
  width: number,
  height: number,
  bezel: number,
  radius: number,
  lut: Float32Array,
  peak: number,
  specularPower: number,
  specularStrength: number,
): FieldPair {
  const refraction = new Uint8ClampedArray(width * height * 4);
  const specular = new Uint8ClampedArray(width * height * 4);

  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const bevel = Math.max(1, bezel);
  const lastSample = lut.length - 1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;

      const px = x + 0.5 - halfWidth;
      const py = y + 0.5 - halfHeight;
      const distance = roundedRectSdf(px, py, halfWidth, halfHeight, radius);

      refraction[offset] = 128;
      refraction[offset + 1] = 128;
      refraction[offset + 2] = 128;
      refraction[offset + 3] = 255;

      specular[offset] = 255;
      specular[offset + 1] = 255;
      specular[offset + 2] = 255;
      specular[offset + 3] = 0;

      if (distance >= 0) continue;

      const depth = -distance;
      const t = clamp(depth / bevel, 0, 1);
      const magnitude = lut[Math.round(t * lastSample)] / peak;
      const direction = roundedRectGradient(
        px,
        py,
        halfWidth,
        halfHeight,
        radius,
      );

      refraction[offset] = encodeDisplacementChannel(direction.x * magnitude);
      refraction[offset + 1] = encodeDisplacementChannel(
        direction.y * magnitude,
      );

      const facing = Math.max(
        0,
        direction.x * LIGHT_X + direction.y * LIGHT_Y,
      );
      const highlight =
        facing ** specularPower * magnitude * specularStrength;
      specular[offset + 3] = Math.round(clamp(highlight, 0, 1) * 255);
    }
  }

  return { refraction, specular };
}

function rasterize(
  field: Uint8ClampedArray,
  width: number,
  height: number,
): string | null {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) return null;

    context.putImageData(new ImageData(field, width, height), 0, 0);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

export function createGlassMaps(
  width: number,
  height: number,
  options: GlassMapOptions,
): GlassMaps {
  const lut = buildRefractionLut(LUT_SAMPLES, options.ior ?? IOR);
  const peak = Math.max(...lut) || 1;

  // O deslocamento em pixels escala com a espessura do vidro. Calculado antes
  // da rasterização para permanecer correto mesmo sem canvas disponível.
  const scale = peak * Math.max(1, options.bezel);

  if (typeof document === "undefined") {
    return { displacement: null, specular: null, scale };
  }

  const size = getDisplacementMapSize(width, height);
  const ratio = size.width / Math.max(1, width);

  const fields = createFields(
    size.width,
    size.height,
    Math.max(1, options.bezel * ratio),
    Math.max(0, options.radius * ratio),
    lut,
    peak,
    options.specularPower ?? DEFAULT_SPECULAR_POWER,
    options.specularStrength ?? DEFAULT_SPECULAR_STRENGTH,
  );

  return {
    displacement: rasterize(fields.refraction, size.width, size.height),
    specular: rasterize(fields.specular, size.width, size.height),
    scale,
  };
}
