"use client";

import { useEffect, useRef } from "react";
import {
  advanceRipples,
  AMPLITUDE,
  createRippleState,
  DECAY,
  FALLOFF,
  FREQ,
  glslFloat,
  IDLE_EPSILON,
  MAX_SOURCES,
  totalAmplitude,
  WAVE_SPEED,
} from "./hero-ripple";

const BASE_TEXTURE = "/hero-base.webp";
const REVEAL_TEXTURE = "/hero-reveal.webp";
const MAX_PIXEL_RATIO = 2;
const OFFSCREEN = -9999;

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// As constantes de onda vêm de hero-ripple.ts, interpoladas como literais
// float. Nenhum número de forma da onda é escrito duas vezes.
const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

uniform sampler2D u_base;
uniform sampler2D u_reveal;
uniform vec2 u_resolution;
uniform vec2 u_texScale;
uniform vec2 u_cursor;
uniform float u_radius;
uniform float u_feather;
uniform float u_time;
uniform int u_count;
uniform vec3 u_sources[${MAX_SOURCES}];
uniform float u_strength[${MAX_SOURCES}];

const float FREQ = ${glslFloat(FREQ)};
const float WAVE_SPEED = ${glslFloat(WAVE_SPEED)};
const float FALLOFF = ${glslFloat(FALLOFF)};
const float DECAY = ${glslFloat(DECAY)};
const float AMPLITUDE = ${glslFloat(AMPLITUDE)};

void main() {
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  float aspect = u_resolution.x / u_resolution.y;

  vec2 offset = vec2(0.0);

  for (int i = 0; i < ${MAX_SOURCES}; i++) {
    if (i >= u_count) break;

    vec2 source = u_sources[i].xy / u_resolution;

    float age = u_time - u_sources[i].z;
    if (age < 0.0) continue;

    vec2 delta = vec2((uv.x - source.x) * aspect, uv.y - source.y);
    float dist = length(delta);
    if (dist < 0.0001) continue;

    float wave = sin(dist * FREQ - age * WAVE_SPEED)
      * exp(-dist * FALLOFF)
      * exp(-age * DECAY)
      * u_strength[i];

    offset += (delta / dist) * wave;
  }

  vec2 rippled = uv + offset * AMPLITUDE;
  vec2 covered = (rippled - 0.5) * u_texScale + 0.5;

  vec3 base = texture2D(u_base, covered).rgb;
  vec3 reveal = texture2D(u_reveal, covered).rgb;

  vec2 cursor = u_cursor / u_resolution;
  vec2 toCursor = vec2(
    (uv.x - cursor.x) * u_resolution.x,
    (uv.y - cursor.y) * u_resolution.y
  );
  float mask = 1.0 - smoothstep(u_radius - u_feather, u_radius, length(toCursor));

  gl_FragColor = vec4(mix(base, reveal, mask), 1.0);
}
`;

// Memoizado: a detecção cria um canvas descartável, e useSyncExternalStore
// no hero relê este valor a cada render.
let webglSupport: boolean | null = null;

export function isWebglAvailable(): boolean {
  if (webglSupport !== null) return webglSupport;
  if (typeof document === "undefined") return false;

  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl") ?? canvas.getContext("experimental-webgl");
    webglSupport = context !== null;
  } catch {
    webglSupport = false;
  }

  return webglSupport;
}

function compile(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);

  const linked = gl.getProgramParameter(program, gl.LINK_STATUS);

  // Os objetos de shader não são mais necessários após o link bem-sucedido;
  // o programa já retém o que precisa.
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!linked) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`failed to load ${src}`));
    image.src = src;
  });
}

function createTexture(
  gl: WebGLRenderingContext,
  image: HTMLImageElement,
  unit: number,
): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;

  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  // Texturas de dimensão arbitrária exigem CLAMP_TO_EDGE e nenhum mipmap em WebGL1.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

  return texture;
}

type HeroRippleCanvasProps = {
  revealRadius: number;
  feather: number;
  onReady?: () => void;
};

export default function HeroRippleCanvas({
  revealRadius,
  feather,
  onReady,
}: HeroRippleCanvasProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readyRef = useRef(onReady);

  useEffect(() => {
    readyRef.current = onReady;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = (canvas.getContext("webgl", { alpha: false }) ??
      canvas.getContext(
        "experimental-webgl",
      )) as WebGLRenderingContext | null;
    if (!gl) return;

    const program = createProgram(gl);
    if (!program) return;

    let disposed = false;
    let frame: number | null = null;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    gl.useProgram(program);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      base: gl.getUniformLocation(program, "u_base"),
      reveal: gl.getUniformLocation(program, "u_reveal"),
      resolution: gl.getUniformLocation(program, "u_resolution"),
      texScale: gl.getUniformLocation(program, "u_texScale"),
      cursor: gl.getUniformLocation(program, "u_cursor"),
      radius: gl.getUniformLocation(program, "u_radius"),
      feather: gl.getUniformLocation(program, "u_feather"),
      time: gl.getUniformLocation(program, "u_time"),
      count: gl.getUniformLocation(program, "u_count"),
      sources: gl.getUniformLocation(program, "u_sources[0]"),
      strength: gl.getUniformLocation(program, "u_strength[0]"),
    };

    const state = createRippleState();
    const sourceData = new Float32Array(MAX_SOURCES * 3);
    const strengthData = new Float32Array(MAX_SOURCES);
    const cursor = { x: OFFSCREEN, y: OFFSCREEN };
    const start = performance.now();
    let textureAspect = 1;
    let ready = false;
    let baseTexture: WebGLTexture | null = null;
    let revealTexture: WebGLTexture | null = null;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const render = () => {
      frame = null;
      if (disposed || !ready) return;

      resize();

      const now = (performance.now() - start) / 1000;
      const canvasAspect = canvas.width / canvas.height;

      // Reproduz background-size: cover recortando o eixo excedente.
      const scaleX =
        textureAspect > canvasAspect ? canvasAspect / textureAspect : 1;
      const scaleY =
        textureAspect > canvasAspect ? 1 : textureAspect / canvasAspect;

      for (let i = 0; i < MAX_SOURCES; i += 1) {
        const source = state.sources[i];
        sourceData[i * 3] = source ? source.x : 0;
        sourceData[i * 3 + 1] = source ? source.y : 0;
        sourceData[i * 3 + 2] = source ? source.birth - start / 1000 : 0;
        strengthData[i] = source ? source.strength : 0;
      }

      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.texScale, scaleX, scaleY);
      gl.uniform2f(uniforms.cursor, cursor.x, cursor.y);
      gl.uniform1f(uniforms.radius, revealRadius);
      gl.uniform1f(uniforms.feather, feather);
      gl.uniform1f(uniforms.time, now);
      gl.uniform1i(uniforms.count, state.count);
      gl.uniform3fv(uniforms.sources, sourceData);
      gl.uniform1fv(uniforms.strength, strengthData);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (totalAmplitude(state, now + start / 1000) > IDLE_EPSILON) {
        schedule();
      }
    };

    const schedule = () => {
      if (frame !== null || disposed) return;
      frame = requestAnimationFrame(render);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!inside) {
        // Sai do hero: o rastro para de crescer e as ondas vivas decaem sozinhas.
        if (cursor.x !== OFFSCREEN) {
          cursor.x = OFFSCREEN;
          cursor.y = OFFSCREEN;
          state.last = null;
          schedule();
        }
        return;
      }

      const ratio = canvas.width / Math.max(1, rect.width);
      cursor.x = (event.clientX - rect.left) * ratio;
      cursor.y = (event.clientY - rect.top) * ratio;
      advanceRipples(state, cursor.x, cursor.y, performance.now());
      schedule();
    };

    Promise.all([loadImage(BASE_TEXTURE), loadImage(REVEAL_TEXTURE)])
      .then(([base, reveal]) => {
        if (disposed) return;

        textureAspect = base.naturalWidth / Math.max(1, base.naturalHeight);
        baseTexture = createTexture(gl, base, 0);
        revealTexture = createTexture(gl, reveal, 1);
        gl.uniform1i(uniforms.base, 0);
        gl.uniform1i(uniforms.reveal, 1);

        ready = true;
        readyRef.current?.();
        schedule();
      })
      .catch(() => {
        /* Sem texturas o hero permanece no fallback CSS. */
      });

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("resize", schedule);

    return () => {
      disposed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", schedule);
      if (baseTexture) gl.deleteTexture(baseTexture);
      if (revealTexture) gl.deleteTexture(revealTexture);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [revealRadius, feather]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hero-canvas"
      data-testid="hero-ripple-canvas"
    />
  );
}
