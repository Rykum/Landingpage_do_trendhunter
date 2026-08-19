'use client';

import { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Geometry, Triangle, Texture, RenderTarget } from 'ogl';
// A folha própria do registro foi removida: um `import` de CSS solto cai
// fora das camadas e ganharia de tudo dentro delas. As regras
// `.ripple-distortion` vivem no @layer page de app/globals.css. Mesma
// correção já aplicada ao GlassSurface, OrbitImages, Lightfall, EvilEye,
// Plasma e AcidSquares.

const MAX_WAVES = 100;
const QUALITY_SCALE = { low: 0.4, medium: 0.7, high: 1 };
const START_SCALE = 1.5;
const LIFE_CONSTANT = Math.log(500);

const waveVertex = `
precision highp float;

attribute vec2 position;
attribute vec2 uv;
attribute vec2 iOffset;
attribute vec2 iScale;
attribute float iOpacity;

varying vec2 vUv;
varying float vOpacity;

void main() {
  vUv = uv;
  vOpacity = iOpacity;
  gl_Position = vec4(iOffset + position * iScale, 0.0, 1.0);
}
`;

const waveFragment = `
precision highp float;

varying vec2 vUv;
varying float vOpacity;

uniform float uRings;

const float PI = 3.141592653589793;
const float EDGE = 0.006737947;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;

  float brush = (exp(-r * 5.0) - EDGE) / (1.0 - EDGE);

  brush *= 0.55 + 0.45 * cos(sqrt(r) * PI * 2.0 * uRings);

  gl_FragColor = vec4(vec3(brush * vOpacity * vOpacity), 1.0);
}
`;

const screenVertex = `
precision highp float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const compositeFragment = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTexture;
uniform sampler2D uDisplacement;
uniform vec2 uResolution;
uniform vec2 uTextureSize;
uniform vec2 uTexel;
// Revelacao circular: nao vem do registro. E o mix(base, reveal) do
// HeroRippleCanvas antigo trazido para ca, para a hero seguir revelando a
// segunda imagem sob o cursor. Com uHasReveal em 0 o bloco inteiro sai do
// caminho e o componente se comporta como o original.
uniform sampler2D uReveal;
uniform vec2 uCursor;
uniform float uRadius;
uniform float uFeather;
uniform float uHasReveal;
uniform vec3 uTint;
uniform vec3 uHighlight;
uniform float uStrength;
uniform float uSwirl;
uniform float uDispersion;
uniform float uGlint;
uniform float uTintAmount;
uniform float uGrayscale;

const float TAU = 6.283185307179586;

vec2 coverUV(vec2 uv) {
  vec2 safe = max(uTextureSize, vec2(1.0));
  vec2 s = uResolution / safe;
  vec2 scaledSize = safe * max(s.x, s.y);
  vec2 offset = (uResolution - scaledSize) * 0.5;
  return (uv * uResolution - offset) / scaledSize;
}

void main() {
  float amount = texture2D(uDisplacement, vUv).r;
  vec2 base = coverUV(vUv);

  float theta = amount * uSwirl * TAU;
  vec2 dir = vec2(sin(theta), cos(theta));
  vec2 push = dir * amount * uStrength;

  vec3 color;
  if (uDispersion > 0.001) {
    float split = uDispersion * 0.25;
    color.r = texture2D(uTexture, base + push * (1.0 + split)).r;
    color.g = texture2D(uTexture, base + push).g;
    color.b = texture2D(uTexture, base + push * (1.0 - split)).b;
  } else {
    color = texture2D(uTexture, base + push).rgb;
  }

  // A segunda imagem e amostrada nas mesmas coordenadas ja distorcidas: as
  // ondas valem para as duas, senao a borda da revelacao denunciaria que
  // sao camadas diferentes.
  if (uHasReveal > 0.5 && uRadius > 0.5) {
    vec3 revealColor = texture2D(uReveal, base + push).rgb;
    float d = length(vUv * uResolution - uCursor);
    float mask = 1.0 - smoothstep(uRadius - uFeather, uRadius, d);
    color = mix(color, revealColor, mask);
  }

  if (uGrayscale > 0.001) {
    color = mix(color, vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), uGrayscale);
  }

  if (uTintAmount > 0.001) {
    color = mix(color, color * uTint * 1.9, clamp(amount * 1.6, 0.0, 1.0) * uTintAmount);
  }

  if (uGlint > 0.001) {
    float ex = texture2D(uDisplacement, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uDisplacement, vUv - vec2(uTexel.x, 0.0)).r;
    float ey = texture2D(uDisplacement, vUv + vec2(0.0, uTexel.y)).r - texture2D(uDisplacement, vUv - vec2(0.0, uTexel.y)).r;
    vec3 normal = normalize(vec3(-ex * 26.0, -ey * 26.0, 1.0));
    vec3 light = normalize(vec3(-0.35, 0.55, 1.0));
    float raw = pow(max(dot(normal, light), 0.0), 22.0);
    float flatSpec = pow(max(light.z, 0.0), 22.0);
    color += uHighlight * clamp((raw - flatSpec) / max(1.0 - flatSpec, 0.0001), 0.0, 1.0) * uGlint;
  }

  gl_FragColor = vec4(color, 1.0);
}
`;

const hexToRGB = hex => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(c => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [1, 1, 1];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const RippleDistortion = ({
  src = 'https://images.unsplash.com/photo-1782977389500-dd7adad33ebe?q=80&w=3416&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  brushSize = 150,
  strength = 0.2,
  swirl = 1,
  rings = 4,
  spread = 5,
  fade = 3,
  spacing = 15,
  dispersion = 0,
  glint = 0,
  tint = '#a855f7',
  tintAmount = 0.1,
  grayscale = true,
  highlightColor = '#ffffff',
  trigger = 'hover',
  clickStrength = 2,
  quality = 'low',
  enabled = true,
  className = '',
  style,
  // Acrescentadas para a hero (ver CircularRevealHero): a segunda imagem e
  // o disco que a revela sob o cursor. Sem `revealSrc` nada disto liga e o
  // componente e o do registro.
  revealSrc,
  revealRadius = 180,
  revealFeather = 54,
  onReady
}) => {
  const mountRef = useRef(null);
  // O registro semeava este ref e o reescrevia no corpo do componente, o que
  // o lint do projeto recusa (escrita em ref durante o render). O valor
  // inicial cobre o primeiro quadro e o efeito abaixo mantém a sincronia —
  // nada aqui é lido durante o render, só dentro do laço e dos eventos.
  const configRef = useRef({
    brushSize,
    spread,
    fade,
    spacing,
    clickStrength,
    trigger,
    enabled
  });
  const uniformsRef = useRef(null);
  // Por ref, não pelo array de dependências: no array, um pai que recriasse
  // a função derrubaria e remontaria o contexto WebGL inteiro.
  const readyRef = useRef(onReady);

  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    configRef.current = {
      brushSize,
      spread,
      fade,
      spacing,
      clickStrength,
      trigger,
      enabled
    };
  }, [brushSize, spread, fade, spacing, clickStrength, trigger, enabled]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new Renderer({
      alpha: false,
      antialias: false,
      // Teto de 1.5 no lugar do 2 do registro, o mesmo do cristal e dos
      // raios. Num monitor 2x isto é 44% menos fragmentos por quadro, e o
      // que se desenha aqui é uma foto desfocada por ondas — não há detalhe
      // que a densidade extra revele.
      dpr: Math.min(window.devicePixelRatio || 1, 1.5)
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 1);
    const canvas = gl.canvas;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    mount.appendChild(canvas);

    const imageTexture = new Texture(gl, {
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE
    });

    const revealTexture = new Texture(gl, {
      generateMipmaps: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE
    });

    let disposed = false;
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      if (disposed) return;
      imageTexture.image = image;
      compositeUniforms.uTextureSize.value = [image.naturalWidth || 1, image.naturalHeight || 1];
      // Só avisa quando há pixel para mostrar. A hero usa isto para trocar
      // do fundo em CSS para o canvas sem piscar um quadro vazio.
      if (!revealSrc) readyRef.current?.();
    };
    image.src = src;

    if (revealSrc) {
      const revealImage = new window.Image();
      revealImage.crossOrigin = 'anonymous';
      revealImage.decoding = 'async';
      revealImage.onload = () => {
        if (disposed) return;
        revealTexture.image = revealImage;
        compositeUniforms.uHasReveal.value = 1;
        readyRef.current?.();
      };
      revealImage.src = revealSrc;
    }

    const offsets = new Float32Array(MAX_WAVES * 2);
    const scales = new Float32Array(MAX_WAVES * 2);
    const opacities = new Float32Array(MAX_WAVES);

    const waves = Array.from({ length: MAX_WAVES }, () => ({
      x: 0,
      y: 0,
      scale: START_SCALE,
      target: START_SCALE,
      size: 1,
      opacity: 0
    }));
    let current = 0;

    const geometry = new Geometry(gl, {
      position: { size: 2, data: new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]) },
      uv: { size: 2, data: new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]) },
      iOffset: { instanced: 1, size: 2, data: offsets },
      iScale: { instanced: 1, size: 2, data: scales },
      iOpacity: { instanced: 1, size: 1, data: opacities }
    });

    const waveUniforms = { uRings: { value: rings } };
    const waveProgram = new Program(gl, {
      vertex: waveVertex,
      fragment: waveFragment,
      uniforms: waveUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false
    });
    waveProgram.setBlendFunc(gl.ONE, gl.ONE);
    const waveMesh = new Mesh(gl, { geometry, program: waveProgram, frustumCulled: false });

    const displacementTarget = new RenderTarget(gl, {
      width: 2,
      height: 2,
      depth: false,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE
    });

    const compositeUniforms = {
      uTexture: { value: imageTexture },
      uDisplacement: { value: displacementTarget.texture },
      uResolution: { value: [1, 1] },
      uTextureSize: { value: [1, 1] },
      uTexel: { value: [1, 1] },
      uTint: { value: hexToRGB(tint) },
      uHighlight: { value: hexToRGB(highlightColor) },
      uStrength: { value: strength },
      uSwirl: { value: swirl },
      uDispersion: { value: dispersion },
      uGlint: { value: glint },
      uTintAmount: { value: tintAmount },
      uGrayscale: { value: grayscale ? 1 : 0 },
      uReveal: { value: revealTexture },
      uCursor: { value: [0, 0] },
      // Nasce fechado e cresce quando o ponteiro entra, como fazia a hero
      // antiga — o disco nunca aparece de estalo no primeiro quadro.
      uRadius: { value: 0 },
      uFeather: { value: revealFeather },
      uHasReveal: { value: 0 }
    };

    const compositeMesh = new Mesh(gl, {
      geometry: new Triangle(gl),
      program: new Program(gl, {
        vertex: screenVertex,
        fragment: compositeFragment,
        uniforms: compositeUniforms,
        depthTest: false,
        depthWrite: false
      })
    });

    uniformsRef.current = { wave: waveUniforms, composite: compositeUniforms };

    let width = 1;
    let height = 1;

    const resize = () => {
      width = Math.max(1, mount.clientWidth);
      height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height);
      compositeUniforms.uResolution.value = [width, height];

      const scale = QUALITY_SCALE[quality] || QUALITY_SCALE.high;
      const fieldW = Math.max(2, Math.round(width * scale));
      const fieldH = Math.max(2, Math.round(height * scale));
      displacementTarget.setSize(fieldW, fieldH);
      compositeUniforms.uTexel.value = [1 / fieldW, 1 / fieldH];
    };

    // Redimensionar reconstrói os alvos: acorda para o novo tamanho ir à tela.
    const ro = new ResizeObserver(() => {
      resize();
      wake();
    });
    ro.observe(mount);
    resize();

    const setNewWave = (x, y, power) => {
      const cfg = configRef.current;
      const wave = waves[current];
      current = (current + 1) % MAX_WAVES;
      wave.x = x;
      wave.y = y;
      wave.scale = START_SCALE * power;
      wave.target = START_SCALE * Math.max(1, cfg.spread) * power;
      wave.size = Math.max(1, cfg.brushSize);
      wave.opacity = 1;
    };

    const localPoint = (clientX, clientY) => {
      const rect = mount.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return null;
      }
      return [clientX - rect.left, rect.height - (clientY - rect.top)];
    };

    let previousX = 0;
    let previousY = 0;

    // Alvo do disco de revelação. O raio real persegue este valor no laço,
    // em vez de saltar: é o que faz a borda abrir e fechar em vez de piscar.
    let targetRadius = 0;

    const onMove = event => {
      const cfg = configRef.current;
      const point = localPoint(event.clientX, event.clientY);

      // A revelação é rastreada antes de qualquer porta: ela não depende do
      // espaçamento entre ondas nem do modo de disparo, e precisa saber
      // quando o ponteiro *saiu* (point nulo) para poder fechar.
      if (revealSrc) {
        const previousTarget = targetRadius;
        if (point) {
          compositeUniforms.uCursor.value = point;
          targetRadius = reduceMotion ? 0 : revealRadius;
          // Mover o cursor dentro do disco também muda a imagem, mesmo com
          // o raio já no alvo — daí acordar a cada movimento, não só na
          // troca de alvo.
          wake();
        } else if (previousTarget !== 0) {
          targetRadius = 0;
          wake();
        }
      }

      if (!cfg.enabled || reduceMotion || cfg.trigger === 'click') return;
      if (!point) return;
      const step = Math.max(1, cfg.spacing);
      if (Math.abs(point[0] - previousX) > step || Math.abs(point[1] - previousY) > step) {
        setNewWave(point[0], point[1], 1);
        previousX = point[0];
        previousY = point[1];
        wake();
      }
    };

    const onDown = event => {
      const cfg = configRef.current;
      if (!cfg.enabled || reduceMotion || cfg.trigger === 'hover') return;
      const point = localPoint(event.clientX, event.clientY);
      if (!point) return;
      setNewWave(point[0], point[1], Math.max(1, cfg.clickStrength));
      wake();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    let raf = 0;
    let previousTime = 0;
    /*
     * Três portas que o arquivo do registro não tinha, e sem as quais este
     * laço desenha um passe de tela cheia a 60fps pelo tempo todo em que a
     * página estiver aberta — inclusive com a hero a três seções de
     * distância. Todos os outros efeitos deste projeto já param assim.
     */
    let onScreen = true;
    let tabVisible = true;
    /* Um quadro a mais depois de tudo parar, para o último estado ir à tela. */
    let settleFrames = 0;

    /** Nada se move: ondas mortas e o disco de revelação fechado ou aberto. */
    const isIdle = () => {
      if (settleFrames > 0) return false;
      if (revealSrc && compositeUniforms.uRadius.value !== targetRadius) {
        return false;
      }
      for (let i = 0; i < MAX_WAVES; i += 1) {
        if (waves[i].opacity > 0) return false;
      }
      return true;
    };

    /** Acorda o laço se ele tiver dormido. Chamado por quem cria movimento. */
    const wake = () => {
      settleFrames = 2;
      if (raf === 0 && onScreen && tabVisible && !disposed) {
        previousTime = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    const loop = now => {
      const delta = previousTime ? Math.min(0.05, (now - previousTime) / 1000) : 0;
      previousTime = now;
      const cfg = configRef.current;

      const growth = reduceMotion ? 0 : 1 - Math.exp(-delta * 1.09);
      const decay = reduceMotion ? 1 : Math.exp((-delta * LIFE_CONSTANT) / Math.max(0.15, cfg.fade));

      // Persegue o alvo por tempo, não por quadro: em 144Hz a abertura leva
      // o mesmo tanto que em 60Hz. Mesma ideia do easeTo da hero antiga, só
      // que independente da taxa de quadros.
      if (revealSrc) {
        const radius = compositeUniforms.uRadius.value;
        const chase = 1 - Math.exp(-delta * 9);
        const next = radius + (targetRadius - radius) * chase;
        compositeUniforms.uRadius.value =
          Math.abs(targetRadius - next) < 0.1 ? targetRadius : next;
      }

      for (let i = 0; i < MAX_WAVES; i += 1) {
        const wave = waves[i];
        if (wave.opacity <= 0) {
          opacities[i] = 0;
          continue;
        }

        wave.opacity *= decay;
        wave.scale += (wave.target - wave.scale) * growth;

        if (wave.opacity < 0.002) {
          wave.opacity = 0;
          opacities[i] = 0;
          continue;
        }

        const half = (wave.scale * wave.size) / 2;
        offsets[i * 2] = (wave.x / width) * 2 - 1;
        offsets[i * 2 + 1] = (wave.y / height) * 2 - 1;
        scales[i * 2] = (half / width) * 2;
        scales[i * 2 + 1] = (half / height) * 2;
        opacities[i] = wave.opacity;
      }

      geometry.attributes.iOffset.needsUpdate = true;
      geometry.attributes.iScale.needsUpdate = true;
      geometry.attributes.iOpacity.needsUpdate = true;

      renderer.render({ scene: waveMesh, target: displacementTarget, clear: true });
      renderer.render({ scene: compositeMesh });

      if (settleFrames > 0) settleFrames -= 1;

      // Só agenda o próximo quadro se ainda houver o que desenhar. Parado,
      // o resultado é uma imagem estática — redesenhá-la 60 vezes por
      // segundo é o custo que não aparece em lugar nenhum.
      if (onScreen && tabVisible && !isIdle()) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };
    raf = requestAnimationFrame(loop);

    // A hero é a primeira tela, mas a página tem outras oito: sem esta porta
    // o shader segue desenhando atrás de todo o resto.
    const io = new IntersectionObserver(
      entries => {
        onScreen = entries[0]?.isIntersecting ?? false;
        if (onScreen) wake();
      },
      { threshold: 0 }
    );
    io.observe(mount);

    const onVisibility = () => {
      tabVisible = document.visibilityState !== 'hidden';
      if (tabVisible) wake();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      uniformsRef.current = null;
      if (canvas.parentNode === mount) mount.removeChild(canvas);
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    };
    // `revealSrc`, `revealRadius` e `revealFeather` entram aqui porque são
    // lidos dentro do efeito (na carga da textura e no laço). `onReady` não:
    // vai por ref, senão um pai que recriasse a função derrubaria o contexto
    // WebGL. Os demais valores só alimentam uniformes, atualizados sem
    // remontar pelo efeito logo abaixo — daí o disable, que é do registro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, quality, revealSrc, revealRadius, revealFeather]);

  useEffect(() => {
    const u = uniformsRef.current;
    if (!u) return;
    u.wave.uRings.value = rings;
    u.composite.uStrength.value = strength;
    u.composite.uSwirl.value = swirl;
    u.composite.uDispersion.value = dispersion;
    u.composite.uGlint.value = glint;
    u.composite.uTintAmount.value = tintAmount;
    u.composite.uGrayscale.value = grayscale ? 1 : 0;
    u.composite.uHighlight.value = hexToRGB(highlightColor);
    u.composite.uTint.value = hexToRGB(tint);
  }, [rings, strength, swirl, dispersion, glint, tintAmount, grayscale, highlightColor, tint]);

  return <div ref={mountRef} className={`ripple-distortion ${className}`.trim()} style={style} />;
};

export default RippleDistortion;
