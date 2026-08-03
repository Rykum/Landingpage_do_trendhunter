# Capítulos de fundo e cristal 3D — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Substituir os fundos por seção, que hoje trocam em corte seco, por um sistema de capítulos com transição interpolada; e acrescentar um cristal de vidro roxo em Three.js na seção de transição, girando com o scroll.

**Architecture:** Uma única camada fixa atrás de toda a página desenha o fundo a partir de três custom properties registradas com `@property`; um `IntersectionObserver` troca um atributo `data-chapter` e o navegador interpola as cores nativamente. O cristal é um componente cliente isolado que só carrega Three.js sob demanda, atrás de portas de capacidade.

**Tech Stack:** Next 16 sobre vinext, React 19, CSS em `@layer`, Three.js 0.185.1, Vitest.

**Base:** commit `a6cc39e`, branch `Pedro_Munhoz`.

## Global Constraints

- **A hero não é tocada.** Nenhuma alteração em `CircularRevealHero.tsx`, `HeroRippleCanvas.tsx`, `hero-ripple.ts`, `hero-motion.ts`, `GlassSurface.tsx`, `liquid-glass.ts`, `LiquidGlassNavbar.tsx`, nem nas regras de hero/navbar/vidro/botão do `globals.css`. `app/page.tsx` **pode** ser editado — não é a hero.
- Todo CSS novo vai dentro do único bloco `@layer sections { }` de `app/styles/sections.css`. Tokens novos vão no `:root` do `globals.css`.
- **Só `transform` e `opacity` animam**, com duas exceções já adjudicadas e comentadas (`transition: color` nos hovers) e uma nova, explícita: a transição das custom properties de cor do fundo, que é o objetivo desta entrega.
- Todo conteúdo nasce no DOM em ordem de leitura. O fundo e o cristal são decorativos: `aria-hidden`, nunca portadores de informação.
- `prefers-reduced-motion: reduce` desliga a interpolação (troca instantânea) e impede o cristal de carregar.
- Três.js é carregado por `import()` dinâmico, nunca no caminho crítico.
- Versões fixadas sem acento circunflexo no `package.json`.
- `npm test`, `npm run lint` e `npm run build` verdes antes de cada commit.

---

### Task 15: Capítulos de fundo

**Files:**
- Create: `app/components/sections/ChapterBackdrop.tsx`, `app/components/sections/ChapterBackdrop.test.tsx`
- Modify: `app/globals.css`, `app/styles/sections.css`, `app/page.tsx`, `app/components/LandingSections.tsx`

**Interfaces:**
- Produces: `ChapterBackdrop` (default export, componente cliente, sem props). Cada seção da narrativa ganha `data-chapter="<slug>"` no elemento `<section>`.

- [ ] **Step 1: Registrar as custom properties e os tokens**

No topo de `app/globals.css`, **antes** do `@layer`, acrescentar:

```css
@property --chap-a {
  syntax: "<color>";
  inherits: true;
  initial-value: #070311;
}

@property --chap-b {
  syntax: "<color>";
  inherits: true;
  initial-value: #050210;
}

@property --chap-glow {
  syntax: "<color>";
  inherits: true;
  initial-value: rgb(137 89 255 / 12%);
}
```

Regras de `@property`: precisa vir antes de qualquer uso, e é uma at-rule de topo — não pode ficar dentro de `@layer`. A declaração `@layer reset, page, sections;` continua sendo a primeira linha do arquivo; o `@property` vem logo depois dela e antes do `@import`.

No `:root` dentro de `@layer page`, acrescentar o token da duração:

```css
    --dur-chapter: 1100ms;
```

- [ ] **Step 2: Escrever o teste que falha**

`app/components/sections/ChapterBackdrop.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import ChapterBackdrop from "./ChapterBackdrop";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("ChapterBackdrop", () => {
  it("renderiza uma camada decorativa invisível para leitores de tela", () => {
    const { container } = render(<ChapterBackdrop />);
    const layer = container.querySelector(".chapter-backdrop");

    expect(layer).toBeInTheDocument();
    expect(layer).toHaveAttribute("aria-hidden", "true");
  });

  it("nasce no primeiro capítulo, sem depender de JavaScript", () => {
    const { container } = render(<ChapterBackdrop />);

    expect(container.querySelector(".chapter-backdrop")).toHaveAttribute(
      "data-chapter",
      "vigilia",
    );
  });

  it("não introduz nenhum conteúdo legível", () => {
    render(<ChapterBackdrop />);

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
```

Run: `npx vitest run app/components/sections/ChapterBackdrop.test.tsx` → FAIL, módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/ChapterBackdrop.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";

const FIRST_CHAPTER = "vigilia";

/**
 * Camada única de fundo para a página inteira. As seções ficam
 * transparentes e esta camada desenha por baixo — é o que permite a cor
 * atravessar a fronteira entre seções em vez de cortar seco.
 *
 * A interpolação é do navegador: as custom properties são registradas com
 * @property, então uma transição CSS comum sabe caminhar entre duas cores.
 * Nenhum JavaScript roda por frame; o observador só troca um atributo.
 */
export default function ChapterBackdrop(): React.JSX.Element {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof IntersectionObserver === "undefined") return;

    const sections = document.querySelectorAll<HTMLElement>("[data-chapter]");
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const chapter = (entry.target as HTMLElement).dataset.chapter;
          if (entry.isIntersecting && chapter) {
            layer.dataset.chapter = chapter;
          }
        }
      },
      { threshold: 0.4, rootMargin: "-20% 0px -20% 0px" },
    );

    sections.forEach((section) => {
      if (section !== layer) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={layerRef}
      className="chapter-backdrop"
      data-chapter={FIRST_CHAPTER}
      aria-hidden="true"
    />
  );
}
```

O `layer` também carrega `data-chapter`, então o seletor `[data-chapter]` o pegaria; o `if (section !== layer)` evita observar a própria camada.

- [ ] **Step 4: Escrever o CSS dos capítulos**

Acrescentar dentro de `@layer sections` em `app/styles/sections.css`:

```css
  /* --- Capítulos de fundo ------------------------------------------------ */

  .chapter-backdrop {
    position: fixed;
    inset: 0;
    z-index: 0;
    background:
      radial-gradient(58% 42% at 50% 18%, var(--chap-glow), transparent 72%),
      linear-gradient(180deg, var(--chap-a), var(--chap-b));
    transition:
      --chap-a var(--dur-chapter) ease,
      --chap-b var(--dur-chapter) ease,
      --chap-glow var(--dur-chapter) ease;
    pointer-events: none;
  }

  /* Os capítulos. Cada um é um estado do mesmo fundo, não um fundo novo. */
  .chapter-backdrop[data-chapter="vigilia"] {
    --chap-a: #070311;
    --chap-b: #050210;
    --chap-glow: rgb(137 89 255 / 12%);
  }

  .chapter-backdrop[data-chapter="ruido"] {
    --chap-a: #050210;
    --chap-b: #08041a;
    --chap-glow: rgb(255 47 156 / 9%);
  }

  .chapter-backdrop[data-chapter="alerta"] {
    --chap-a: #0a0526;
    --chap-b: #050210;
    --chap-glow: rgb(137 89 255 / 20%);
  }

  .chapter-backdrop[data-chapter="recursos"] {
    --chap-a: #050210;
    --chap-b: #0a0524;
    --chap-glow: rgb(137 89 255 / 14%);
  }

  .chapter-backdrop[data-chapter="rota"] {
    --chap-a: #08041c;
    --chap-b: #050210;
    --chap-glow: rgb(79 200 255 / 10%);
  }

  /* O dossiê zera o brilho: a contenção é o que faz a prova parecer sóbria. */
  .chapter-backdrop[data-chapter="dossie"] {
    --chap-a: #050210;
    --chap-b: #050210;
    --chap-glow: rgb(137 89 255 / 0%);
  }

  .chapter-backdrop[data-chapter="duvidas"] {
    --chap-a: #050210;
    --chap-b: #07031a;
    --chap-glow: rgb(137 89 255 / 7%);
  }

  /* O fecho: a luz volta, e desta vez vem de baixo. */
  .chapter-backdrop[data-chapter="cta"] {
    --chap-a: #050210;
    --chap-b: #0d0630;
    --chap-glow: rgb(255 47 156 / 16%);
  }

  @media (prefers-reduced-motion: reduce) {
    .chapter-backdrop { transition: none; }
  }
```

- [ ] **Step 5: Tornar as seções transparentes**

Ainda em `sections.css`:

1. `.section` — trocar `background: var(--night);` por `background: transparent;` e acrescentar `z-index: 1;` (a regra já tem `position: relative` via `.section`; confirmar, e adicionar se faltar).
2. `.signal-watch` — remover a declaração `background: linear-gradient(...)` inteira. O capítulo `vigilia` reproduz o mesmo degradê.
3. `.alert-showcase` — remover a declaração `background:` (o radial roxo mais o `--night`). O capítulo `alerta` assume.
4. `.signal-route` — remover a declaração `background: linear-gradient(...)`. O capítulo `rota` assume.
5. `.dossier` — remover `background: var(--night);`. O capítulo `dossie` assume, e mantém a mesma chapadura.
6. `.site-footer` — **manter** `background: var(--night);`. O rodapé fecha a página em cor sólida de propósito, sem participar dos capítulos.

Não mexer em `.alert-card`, `.spec-card`, `.glass-surface` nem em qualquer `background` de componente interno — só nos fundos de seção.

- [ ] **Step 6: Marcar cada seção com seu capítulo**

Acrescentar `data-chapter` ao elemento `<section>` de cada componente, sem alterar mais nada neles:

| Componente | Atributo |
| --- | --- |
| `SignalWatch.tsx` | `data-chapter="vigilia"` |
| `NoiseField.tsx` | `data-chapter="ruido"` |
| `AlertShowcase.tsx` | `data-chapter="alerta"` |
| `PillarOrbit.tsx` | `data-chapter="recursos"` |
| `SignalRoute.tsx` | `data-chapter="rota"` |
| `Dossier.tsx` | `data-chapter="dossie"` |
| `Objections.tsx` | `data-chapter="duvidas"` |
| `FinalCall.tsx` | `data-chapter="cta"` |

- [ ] **Step 7: Montar a camada**

Em `app/page.tsx`, importar `ChapterBackdrop` e renderizá-lo como **primeiro filho** de `<main className="landing-page">`, antes de `<LiquidGlassNavbar />` e de `<CircularRevealHero />`:

```tsx
    <main className="landing-page">
      <ChapterBackdrop />
      <LiquidGlassNavbar />
      <CircularRevealHero />
      <LandingSections />
    </main>
```

A ordem no DOM é o que garante que a hero, opaca e posterior, continue pintando por cima da camada fixa. Verificar isso no navegador antes de commitar: a hero não pode mudar em nada.

- [ ] **Step 8: Verificar**

```bash
npm test && npm run lint && npm run build
```

Depois `npm run dev` e conferir, em 1440px e 390px:

- a hero está idêntica;
- rolando devagar entre seções, a cor do fundo **caminha** em vez de saltar;
- o dossiê chega sem brilho nenhum;
- nenhuma seção mostra um retângulo de cor diferente do fundo — se aparecer, sobrou um `background` de seção;
- com movimento reduzido ligado, a troca é instantânea e nada quebra.

- [ ] **Step 9: Commit**

```bash
git add app/globals.css app/styles/sections.css app/page.tsx app/components/sections/
git commit -m "feat: fundo em capítulos com transição interpolada entre seções"
```

---

### Task 16: Cristal de vidro em Three.js

**Files:**
- Create: `app/components/sections/CrystalScene.tsx`, `app/components/sections/CrystalScene.test.tsx`
- Create: `app/components/motion/webgl-support.ts`, `app/components/motion/webgl-support.test.ts`
- Modify: `package.json`, `app/components/sections/SignalWatch.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `prefersReducedMotion` de `../motion/useGsap`.
- Produces: `canRenderCrystal(): boolean` de `motion/webgl-support.ts`; `CrystalScene` (default export, componente cliente, sem props).

- [ ] **Step 1: Instalar**

```bash
npm install --save-exact three@0.185.1
npm install --save-exact --save-dev @types/three@0.185.3
```

- [ ] **Step 2: Escrever os testes que falham**

`app/components/motion/webgl-support.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { canRenderCrystal } from "./webgl-support";

afterEach(() => vi.unstubAllGlobals());

function stubEnvironment(options: {
  reduce: boolean;
  width: number;
  cores: number;
  webgl: boolean;
}) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: options.reduce && query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  vi.stubGlobal("innerWidth", options.width);
  vi.stubGlobal("navigator", { hardwareConcurrency: options.cores });
  vi.stubGlobal("document", {
    createElement: () => ({
      getContext: () => (options.webgl ? {} : null),
    }),
  });
}

describe("canRenderCrystal", () => {
  it("aceita um desktop capaz", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: true });
    expect(canRenderCrystal()).toBe(true);
  });

  it("recusa sob movimento reduzido", () => {
    stubEnvironment({ reduce: true, width: 1440, cores: 8, webgl: true });
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa em tela estreita", () => {
    stubEnvironment({ reduce: false, width: 900, cores: 8, webgl: true });
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa em máquina de poucos núcleos", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 2, webgl: true });
    expect(canRenderCrystal()).toBe(false);
  });

  it("recusa sem WebGL", () => {
    stubEnvironment({ reduce: false, width: 1440, cores: 8, webgl: false });
    expect(canRenderCrystal()).toBe(false);
  });
});
```

`app/components/sections/CrystalScene.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import CrystalScene from "./CrystalScene";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("CrystalScene", () => {
  it("renderiza um contêiner decorativo, invisível para leitores de tela", () => {
    const { container } = render(<CrystalScene />);
    const mount = container.querySelector(".crystal-scene");

    expect(mount).toBeInTheDocument();
    expect(mount).toHaveAttribute("aria-hidden", "true");
  });

  it("não carrega three.js sob movimento reduzido", () => {
    const { container } = render(<CrystalScene />);

    expect(container.querySelector("canvas")).not.toBeInTheDocument();
    expect(container.querySelector(".crystal-scene")).toHaveAttribute(
      "data-active",
      "false",
    );
  });
});
```

- [ ] **Step 3: Implementar a porta de capacidade**

`app/components/motion/webgl-support.ts`:

```ts
/** Núcleos mínimos. Abaixo disso o cristal rouba frames do scroll. */
const MIN_CORES = 4;

/** Abaixo desta largura não há espaço de composição para o objeto. */
const MIN_WIDTH = 1024;

function hasWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

/**
 * Portas de capacidade para o cristal. Todas precisam passar: na dúvida,
 * a página fica sem o objeto, que é decorativo por definição.
 */
export function canRenderCrystal(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof document === "undefined") return false;
  if (typeof window.matchMedia !== "function") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if ((window.innerWidth ?? 0) < MIN_WIDTH) return false;
  if ((navigator.hardwareConcurrency ?? 0) < MIN_CORES) return false;

  return hasWebgl();
}
```

- [ ] **Step 4: Implementar a cena**

`app/components/sections/CrystalScene.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import { canRenderCrystal } from "../motion/webgl-support";

/** Retina só queima preenchimento num objeto que a refração já borra. */
const MAX_DPR = 1.5;

/**
 * Cristal de vidro roxo. Three.js entra por import dinâmico e só depois
 * das portas de capacidade — em qualquer recusa a seção segue sem o objeto,
 * que é decoração e nunca carrega informação.
 */
export default function CrystalScene(): React.JSX.Element {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !canRenderCrystal()) return;

    let disposed = false;
    let cleanup: (() => void) | null = null;

    void import("three").then((THREE) => {
      if (disposed || !mount) return;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_DPR));
      renderer.setClearAlpha(0);
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 4.2);

      // Ambiente procedural: um degradê da paleta da marca vira o env map
      // que o vidro refrata. Sem isso, transmission não tem o que mostrar.
      const envCanvas = document.createElement("canvas");
      envCanvas.width = 64;
      envCanvas.height = 256;
      const ctx = envCanvas.getContext("2d");
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, "#ff2f9c");
        grad.addColorStop(0.35, "#8959ff");
        grad.addColorStop(0.7, "#4fc8ff");
        grad.addColorStop(1, "#050210");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 256);
      }
      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      envTexture.colorSpace = THREE.SRGBColorSpace;

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromEquirectangular(envTexture);
      scene.environment = envRT.texture;

      const geometry = new THREE.OctahedronGeometry(1.15, 0);
      geometry.scale(1, 1.55, 1);

      const material = new THREE.MeshPhysicalMaterial({
        transmission: 1,
        thickness: 1.6,
        roughness: 0.08,
        ior: 1.7,
        metalness: 0,
        // Dispersão cromática: a mesma ideia do filtro do GlassSurface.
        iridescence: 0.4,
        iridescenceIOR: 1.4,
        color: new THREE.Color("#c9b3ff"),
        attenuationColor: new THREE.Color("#8959ff"),
        attenuationDistance: 1.4,
        envMapIntensity: 1.4,
        transparent: true,
      });

      const crystal = new THREE.Mesh(geometry, material);
      scene.add(crystal);

      const key = new THREE.PointLight("#ff2f9c", 22, 12);
      key.position.set(-2.4, 2.2, 2.6);
      const rim = new THREE.PointLight("#4fc8ff", 14, 12);
      rim.position.set(2.6, -1.4, 1.8);
      scene.add(key, rim);

      const resize = () => {
        const { width, height } = mount.getBoundingClientRect();
        if (width < 2 || height < 2) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };

      let visible = false;
      let queued = false;

      const render = () => {
        queued = false;
        const rect = mount.getBoundingClientRect();
        const progress =
          1 - rect.top / Math.max(1, window.innerHeight + rect.height);

        crystal.rotation.y = progress * Math.PI * 2.4;
        crystal.rotation.x = 0.32 + progress * Math.PI * 0.7;

        renderer.render(scene, camera);
      };

      // O loop dorme como o da hero: só acorda em scroll, resize ou
      // quando a seção volta à viewport.
      const schedule = () => {
        if (queued || disposed || !visible) return;
        queued = true;
        requestAnimationFrame(render);
      };

      const observer = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? false;
          if (visible) schedule();
        },
        { rootMargin: "120px" },
      );
      observer.observe(mount);

      const onResize = () => {
        resize();
        schedule();
      };

      const onContextLost = (event: Event) => {
        event.preventDefault();
        mount.dataset.active = "false";
      };

      resize();
      mount.dataset.active = "true";

      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", onResize);
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);

      cleanup = () => {
        observer.disconnect();
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", onResize);
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

        geometry.dispose();
        material.dispose();
        envTexture.dispose();
        envRT.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        mount.dataset.active = "false";
      };
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="crystal-scene"
      data-active="false"
      aria-hidden="true"
    />
  );
}
```

- [ ] **Step 5: CSS da cena**

Acrescentar em `@layer sections`:

```css
  /* --- Cristal ------------------------------------------------------------ */

  .crystal-scene {
    position: absolute;
    inset-block: 50% auto;
    inset-inline-end: clamp(2rem, 8vw, 8rem);
    z-index: 0;
    width: min(30vw, 22rem);
    aspect-ratio: 3 / 4;
    translate: 0 -50%;
    opacity: 0;
    transition: opacity var(--dur-slow, 900ms) var(--ease-signal);
    pointer-events: none;
  }

  .crystal-scene[data-active="true"] { opacity: 1; }

  .crystal-scene canvas { display: block; width: 100%; height: 100%; }

  /* Abaixo do limiar o objeto nunca carrega; a regra evita reservar
     espaço numa tela onde ele não vai existir. */
  @media (max-width: 1023px) {
    .crystal-scene { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .crystal-scene { display: none; }
  }
```

- [ ] **Step 6: Montar na seção de transição**

Em `app/components/sections/SignalWatch.tsx`, importar `CrystalScene` e renderizá-lo como último filho do `<section>`, depois dos parágrafos. Nada mais muda no componente — ele continua sendo servidor; `CrystalScene` é que é cliente.

Confirmar que `.signal-watch` tem `position: relative` (a regra `.section` já dá) e que o texto continua legível por cima: o cristal está em `z-index: 0` e o conteúdo da seção não tem z-index, então adicionar `position: relative; z-index: 1;` aos filhos de texto do `.signal-watch` se o cristal cobrir o texto.

- [ ] **Step 7: Verificar**

```bash
npm test && npm run lint && npm run build
```

Medir o impacto no bundle: `ls -la dist/client/assets/*.js` antes e depois, e registrar no relatório o tamanho do chunk do Three.js e a confirmação de que ele **não** está no grafo de entrada — deve aparecer só como chunk separado, carregado sob demanda.

No navegador, em 1440px: o cristal aparece à direita da frase de transição, gira conforme o scroll, e some da tela junto com a seção. Na aba de rede, o chunk do Three.js só baixa depois do primeiro paint. Em 390px e com movimento reduzido: o cristal não existe e nada baixa.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json app/components/ app/styles/sections.css
git commit -m "feat: cristal de vidro em three.js na seção de transição"
```

---

## Self-review

**Cobertura:** capítulos (Task 15) e cristal (Task 16). As duas restrições novas — `@property` fora do `@layer`, e Three.js fora do caminho crítico — estão nas Global Constraints e verificadas nos Steps 8 e 7 respectivamente.

**Nomes entre tasks:** `canRenderCrystal` (Task 16, Step 3) é consumido no Step 4 da mesma task. `ChapterBackdrop` (Task 15) é montado em `page.tsx` no Step 7. Os oito slugs de capítulo do Step 6 da Task 15 correspondem exatamente aos oito seletores do Step 4.

**Risco conhecido:** `MeshPhysicalMaterial` com `transmission: 1` renderiza a cena duas vezes por frame. Com um objeto e duas luzes numa viewport de 22rem isso é aceitável, e o loop dorme fora da viewport — mas é o ponto a medir primeiro se o scroll engasgar.
