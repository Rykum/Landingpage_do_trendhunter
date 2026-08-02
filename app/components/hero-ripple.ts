/** Número máximo de ondas vivas. Precisa bater com o tamanho do array no shader. */
export const MAX_SOURCES = 12;

/** Distância percorrida pelo ponteiro, em px, entre duas ondas. */
export const SPAWN_DISTANCE = 14;

/** Velocidade do ponteiro, em px/ms, que satura a força da onda. */
export const MAX_SPEED = 2.5;

/** Piso de força, para que um movimento lento ainda deixe rastro. */
export const MIN_STRENGTH = 0.15;

// Constantes de forma da onda. O fragment shader de HeroRippleCanvas.tsx
// interpola estes valores via glslFloat — não os repita lá.
export const FREQ = 62;
export const WAVE_SPEED = 7.5;
export const FALLOFF = 9;
export const DECAY = 2.2;
export const AMPLITUDE = 0.01;

/** Abaixo disso a animação é imperceptível e o loop pode parar. */
export const IDLE_EPSILON = 0.01;

export type RippleSource = {
  x: number;
  y: number;
  birth: number;
  strength: number;
};

export type RippleState = {
  sources: RippleSource[];
  next: number;
  count: number;
  last: { x: number; y: number; time: number } | null;
  travelled: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function createRippleState(): RippleState {
  return { sources: [], next: 0, count: 0, last: null, travelled: 0 };
}

/**
 * Formata um número como literal `float` de GLSL.
 * `62` é inteiro em GLSL e não compila onde se espera float; precisa ser `62.0`.
 */
export function glslFloat(value: number): string {
  return Number.isInteger(value) ? `${value}.0` : `${value}`;
}

/**
 * Consome uma posição de ponteiro. Devolve `true` quando uma onda nasceu.
 * `now` em milissegundos; `birth` é gravado em segundos, a unidade do shader.
 */
export function advanceRipples(
  state: RippleState,
  x: number,
  y: number,
  now: number,
): boolean {
  if (state.last === null) {
    state.last = { x, y, time: now };
    state.travelled = 0;
    return false;
  }

  const distance = Math.hypot(x - state.last.x, y - state.last.y);
  const elapsed = Math.max(1, now - state.last.time);
  const speed = distance / elapsed;

  state.travelled += distance;
  state.last = { x, y, time: now };

  if (state.travelled < SPAWN_DISTANCE) return false;

  state.travelled = 0;

  const source: RippleSource = {
    x,
    y,
    birth: now / 1000,
    strength: clamp(speed / MAX_SPEED, MIN_STRENGTH, 1),
  };

  state.sources[state.next] = source;
  state.next = (state.next + 1) % MAX_SOURCES;
  state.count = Math.min(state.count + 1, MAX_SOURCES);

  return true;
}

/** Envelope da onda: cai com a distância da fonte e com a idade. */
export function rippleAmplitude(distance: number, ageSeconds: number): number {
  return Math.exp(-distance * FALLOFF) * Math.exp(-ageSeconds * DECAY);
}

/** Energia restante no sistema, usada para decidir quando parar o loop. */
export function totalAmplitude(
  state: RippleState,
  nowSeconds: number,
): number {
  let total = 0;

  for (let i = 0; i < state.count; i += 1) {
    const source = state.sources[i];
    if (!source) continue;
    total += source.strength * Math.exp(-(nowSeconds - source.birth) * DECAY);
  }

  return total;
}
