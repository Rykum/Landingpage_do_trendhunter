# Trend Hunter Liquid Glass Landing — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar a landing placeholder "LUMEN" na página de anúncio do Trend Hunter, com refração de vidro fisicamente fundamentada, uma esteira de ondulação WebGL no hero e tipografia Inter Variable self-hosted.

**Architecture:** Três módulos puros (`liquid-glass.ts` para óptica, `hero-ripple.ts` para o estado das ondas, `site-content.ts` para copy e links) alimentam três componentes de apresentação (`GlassSurface.tsx`, `HeroRippleCanvas.tsx` e os componentes de página). O vidro real usa `backdrop-filter: url(#filtro)` com `feImage` + `feDisplacementMap` + `feBlend`, disponível apenas em Chromium, com fallback de `blur()` em camadas. O hero usa WebGL quando disponível e cai nas camadas de máscara CSS existentes quando não.

**Tech Stack:** Next 16 sobre `vinext` (Cloudflare Workers), React 19, TypeScript 5.9, Vitest 4 + Testing Library em jsdom, `sharp` (já em `node_modules`), WebGL1 sem dependências externas. CSS vanilla em `@layer` — o projeto tem Tailwind instalado mas **não o usa**; não introduza classes Tailwind.

## Global Constraints

- Idioma de toda a copy visível: **português do Brasil**. Nenhum texto de interface em inglês.
- A marca é **Trend Hunter**. A string `LUMEN` não pode sobreviver em nenhum arquivo.
- Link de WhatsApp, exato: `https://wa.me/5545999785734`
- Link do app, exato: `https://trend-hunter-seven.vercel.app`
- O link do Telegram **não existe ainda**. `CONTACT.telegram` é `null` e o botão correspondente não é renderizado enquanto for `null`. Nunca inventar uma URL de Telegram.
- Testes ficam ao lado do fonte (`app/components/X.tsx` → `app/components/X.test.tsx`).
- CSS novo entra dentro de `@layer page` em `app/globals.css`, seguindo o arquivo existente.
- Todo commit deve deixar `npm test` verde. Se uma tarefa altera uma API consumida por outro arquivo, atualize o consumidor na mesma tarefa.
- **Lint:** o branch já começa com **um** erro pré-existente, `react-hooks/set-state-in-effect` em `app/components/LiquidGlassNavbar.tsx:31`. Ele não foi introduzido por este plano e desaparece na Task 8, quando o navbar vira um componente sem estado. Até lá, `npm run lint` deve reportar esse erro e **nenhum outro**. A partir da Task 8, o lint tem que ficar totalmente limpo.
- Nunca chame `setState` de forma síncrona no corpo de um `useEffect` — a regra acima trata isso como erro. Dentro de callbacks (`requestAnimationFrame`, listeners, promises) é permitido.
- Não apagar `public/hero-base.jpg` nem `public/hero-reveal.jpg`.
- Não adicionar dependências ao `package.json`.

---

## File Structure

**Módulos puros (sem DOM, testáveis isoladamente):**

| Arquivo | Responsabilidade |
| --- | --- |
| `app/components/site-content.ts` | Copy e links da página. Fonte única de verdade textual. |
| `app/components/liquid-glass.ts` | Geometria (SDF), óptica (squircle + Snell) e rasterização dos mapas. |
| `app/components/hero-ripple.ts` | Ciclo de vida das fontes de onda. Constantes compartilhadas com o shader. |
| `app/components/hero-motion.ts` | Já existe. Easing do reveal. Sem alteração. |

**Componentes:**

| Arquivo | Responsabilidade |
| --- | --- |
| `app/components/GlassSurface.tsx` | Superfície de vidro reutilizável: mede, gera mapas, injeta `<filter>`. |
| `app/components/HeroRippleCanvas.tsx` | Renderizador WebGL do hero: texturas, ondas e reveal. |
| `app/components/CircularRevealHero.tsx` | Hero: orquestra canvas, fallback CSS e painel de copy. |
| `app/components/LiquidGlassNavbar.tsx` | Navegação. |
| `app/components/LandingSections.tsx` | Seções abaixo do hero. |

**Suporte:**

| Arquivo | Responsabilidade |
| --- | --- |
| `scripts/optimize-hero-images.mjs` | Conversão pontual dos JPGs para WebP. |
| `app/globals.css` | Tokens, tipografia, vidro e layout. |
| `app/layout.tsx` | Metadata e preload da fonte. |

---

### Task 1: Assets — imagens WebP e Inter Variable

Nada mais funciona bem antes disso: o hero WebGL carrega as texturas por URL e o CSS referencia a fonte. 20,5 MB de JPG destruiriam qualquer medida de performance feita nas tarefas seguintes.

**Files:**
- Create: `scripts/optimize-hero-images.mjs`
- Create: `public/hero-base.webp`, `public/hero-reveal.webp`
- Create: `public/fonts/inter-latin-wght-normal.woff2`

**Interfaces:**
- Consumes: nada.
- Produces: os caminhos públicos `/hero-base.webp`, `/hero-reveal.webp` e `/fonts/inter-latin-wght-normal.woff2`. Tasks 6, 7 e 10 dependem deles.

- [ ] **Step 1: Escrever o script de otimização**

Crie `scripts/optimize-hero-images.mjs`. O `sharp` já está em `node_modules` como dependência transitiva — importe direto, não instale nada.

```js
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const MAX_WIDTH = 2560;
const QUALITY = 82;

const SOURCES = ["hero-base", "hero-reveal"];

async function optimize(name) {
  const input = path.join(PUBLIC_DIR, `${name}.jpg`);
  const output = path.join(PUBLIC_DIR, `${name}.webp`);

  const info = await sharp(input)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(output);

  console.log(
    `${name}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`,
  );
}

await mkdir(PUBLIC_DIR, { recursive: true });
for (const name of SOURCES) {
  await optimize(name);
}
```

- [ ] **Step 2: Rodar o script**

Run: `node scripts/optimize-hero-images.mjs`
Expected: duas linhas de saída, cada uma com largura 2560 e tamanho bem abaixo de 1000 KB.

- [ ] **Step 3: Conferir o ganho**

Run: `ls -la public/hero-base.jpg public/hero-base.webp public/hero-reveal.jpg public/hero-reveal.webp`
Expected: os `.webp` somados ficam abaixo de 2 MB, contra 20,5 MB dos `.jpg`. Os `.jpg` continuam presentes.

Se algum `.webp` passar de 1 MB, baixe `QUALITY` para 75 e rode de novo. Não mexa em `MAX_WIDTH`.

- [ ] **Step 4: Baixar a fonte**

Inter Variable, subset latino — 48 KB, cobre os acentos do português (ã, õ, ç, é, â).

```bash
mkdir -p public/fonts
curl -fsSL -o public/fonts/inter-latin-wght-normal.woff2 \
  "https://cdn.jsdelivr.net/npm/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"
```

- [ ] **Step 5: Verificar a fonte**

Run: `ls -la public/fonts/inter-latin-wght-normal.woff2`
Expected: arquivo presente, aproximadamente 48 KB. Se vier com poucos bytes, o download falhou — não prossiga com um arquivo truncado.

- [ ] **Step 6: Commit**

```bash
git add scripts/optimize-hero-images.mjs public/hero-base.webp public/hero-reveal.webp public/fonts/inter-latin-wght-normal.woff2
git commit -m "chore: add WebP hero images and self-hosted Inter Variable"
```

---

### Task 2: Conteúdo do site

Centraliza copy e links. Existe principalmente para que o link do Telegram tenha um único ponto de troca e para que nenhum CTA morto seja renderizado.

**Files:**
- Create: `app/components/site-content.ts`
- Test: `app/components/site-content.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `BRAND: { name: string; nav: ReadonlyArray<{ label: string; href: string }>; ctaLabel: string }`
  - `CONTACT: { whatsapp: string; telegram: string | null; app: string }`
  - `HERO: { eyebrow: string; title: string; subtitle: string; support: string; primaryCta: string; secondaryCta: string }`
  - `PROBLEM: { eyebrow: string; title: string; before: { title: string; items: readonly string[] }; after: { title: string; items: readonly string[] } }`
  - `PILLARS: { eyebrow: string; title: string; items: ReadonlyArray<{ title: string; body: string }> }`
  - `HOW: { eyebrow: string; title: string; steps: ReadonlyArray<{ number: string; title: string; body: string }> }`
  - `FINAL_CTA: { title: string; body: string; whatsappLabel: string; telegramLabel: string }`

- [ ] **Step 1: Escrever o teste que falha**

Crie `app/components/site-content.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { BRAND, CONTACT, HERO, HOW, PILLARS, PROBLEM } from "./site-content";

describe("site-content", () => {
  it("uses the Trend Hunter brand", () => {
    expect(BRAND.name).toBe("TREND HUNTER");
  });

  it("points the WhatsApp CTA at the real number", () => {
    expect(CONTACT.whatsapp).toBe("https://wa.me/5545999785734");
  });

  it("leaves Telegram unset until a real channel exists", () => {
    expect(CONTACT.telegram).toBeNull();
  });

  it("links the secondary CTA to the running app", () => {
    expect(CONTACT.app).toBe("https://trend-hunter-seven.vercel.app");
  });

  it("keeps every nav entry anchored to a section on the page", () => {
    for (const entry of BRAND.nav) {
      expect(entry.href).toMatch(/^#/);
    }
  });

  it("leads with the product promise", () => {
    expect(HERO.title).toBe("Pare de correr atrás da informação.");
  });

  it("describes the four product pillars", () => {
    expect(PILLARS.items).toHaveLength(4);
  });

  it("describes three steps", () => {
    expect(HOW.steps.map((step) => step.number)).toEqual(["01", "02", "03"]);
  });

  it("contrasts the before and after states", () => {
    expect(PROBLEM.before.items.length).toBeGreaterThan(0);
    expect(PROBLEM.after.items.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Rodar o teste para ver falhar**

Run: `npx vitest run app/components/site-content.test.ts`
Expected: FAIL — "Failed to resolve import ./site-content"

- [ ] **Step 3: Escrever o conteúdo**

Crie `app/components/site-content.ts`:

```ts
export const BRAND = {
  name: "TREND HUNTER",
  nav: [
    { label: "Problema", href: "#problema" },
    { label: "Recursos", href: "#recursos" },
    { label: "Como funciona", href: "#como" },
  ],
  ctaLabel: "Falar agora",
} as const;

export const CONTACT = {
  whatsapp: "https://wa.me/5545999785734",
  // TODO: trocar este null pelo link real do canal do Telegram quando ele existir.
  // Enquanto for null, o botão de Telegram simplesmente não é renderizado.
  telegram: null as string | null,
  app: "https://trend-hunter-seven.vercel.app",
} as const;

export const HERO = {
  eyebrow: "Monitoramento com IA · 24/7",
  title: "Pare de correr atrás da informação.",
  subtitle: "Deixe ela chegar até você.",
  support:
    "IA que vasculha a internet 24 horas por dia, filtra pelo seu critério e te avisa com a análise pronta.",
  primaryCta: "Falar no WhatsApp",
  secondaryCta: "Ver o Trend Hunter",
} as const;

export const PROBLEM = {
  eyebrow: "O problema",
  title: "Você não perde por falta de informação. Perde por chegar depois.",
  before: {
    title: "Hoje",
    items: [
      "Horas de scroll manual atrás do que já está rodando.",
      "A trend aparece no seu feed quando já morreu.",
      "O preço que você esperava já voltou a subir.",
      "O concorrente publicou primeiro e levou o alcance.",
    ],
  },
  after: {
    title: "Com o Trend Hunter",
    items: [
      "O alerta chega pronto, sem você procurar.",
      "Vem explicado: o que aconteceu e por que importa.",
      "Chega na hora em que ainda dá para agir.",
      "Roda 24/7, mesmo quando você não está olhando.",
    ],
  },
} as const;

export const PILLARS = {
  eyebrow: "Recursos",
  title: "Quatro frentes, um único alerta.",
  items: [
    {
      title: "Conteúdo viral",
      body: "TikTok, Instagram e YouTube monitorados em tempo real. Você recebe as métricas de performance e a análise de por que aquilo performou.",
    },
    {
      title: "Preços e concorrência",
      body: "Produtos e concorrentes sob observação. Queda de preço, volta de estoque e cupom novo viram alerta no instante em que acontecem.",
    },
    {
      title: "Informação sob medida",
      body: "Notícias e atualizações resumidas pelo seu critério. Só o que importa para você, sem o ruído do resto da internet.",
    },
    {
      title: "Automação de tarefas",
      body: "O trabalho repetitivo sai da sua mão: a IA coleta, organiza, publica e te reporta o resultado.",
    },
  ],
} as const;

export const HOW = {
  eyebrow: "Como funciona",
  title: "Três passos e você para de procurar.",
  steps: [
    {
      number: "01",
      title: "Você define o critério",
      body: "Diga o que quer acompanhar: um nicho, um concorrente, um produto, um tema.",
    },
    {
      number: "02",
      title: "A IA vasculha 24/7",
      body: "O monitoramento roda sem pausa em várias fontes ao mesmo tempo, filtrando pelo que você pediu.",
    },
    {
      number: "03",
      title: "O alerta chega explicado",
      body: "Você recebe o achado com a análise junto — o que é, por que subiu e o que dá para fazer com isso.",
    },
  ],
} as const;

export const FINAL_CTA = {
  title: "Chega de descobrir depois.",
  body: "Fale com a gente e configure o seu monitoramento hoje.",
  whatsappLabel: "Falar no WhatsApp",
  telegramLabel: "Entrar no canal do Telegram",
} as const;
```

- [ ] **Step 4: Rodar o teste para ver passar**

Run: `npx vitest run app/components/site-content.test.ts`
Expected: PASS, 9 testes.

- [ ] **Step 5: Commit**

```bash
git add app/components/site-content.ts app/components/site-content.test.ts
git commit -m "feat: add Trend Hunter site content module"
```

---

### Task 3: Motor de vidro — squircle, SDF e Snell

Reescreve `liquid-glass.ts`. O bisel linear atual (`createRoundedRectDisplacementField`) sai; entram a superfície squircle, o SDF de retângulo arredondado, a magnitude por Snell e a geração dos dois mapas.

`LiquidGlassNavbar.tsx` importa `createDisplacementMapDataUrl`, que deixa de existir. Ele é ajustado **nesta mesma tarefa**, no mínimo necessário para o build continuar verde. O rebrand completo do navbar é a Task 8.

**Files:**
- Modify: `app/components/liquid-glass.ts` (reescrita completa)
- Modify: `app/components/liquid-glass.test.ts` (reescrita completa)
- Modify: `app/components/LiquidGlassNavbar.tsx:4,43` (trocar a chamada)

**Interfaces:**
- Consumes: nada.
- Produces:
  - `convexSquircle(x: number): number`
  - `roundedRectSdf(px: number, py: number, halfWidth: number, halfHeight: number, radius: number): number`
  - `roundedRectGradient(px, py, halfWidth, halfHeight, radius): DisplacementVector`
  - `refractionMagnitude(t: number, ior?: number): number`
  - `buildRefractionLut(samples?: number, ior?: number): Float32Array`
  - `normalizeDisplacementVector(x, y): DisplacementVector` *(inalterada)*
  - `encodeDisplacementChannel(component: number): number` *(inalterada)*
  - `getDisplacementMapSize(width, height): { width: number; height: number }` *(inalterada)*
  - `createGlassMaps(width: number, height: number, options: GlassMapOptions): GlassMaps`
  - `type GlassMapOptions = { bezel: number; radius: number; ior?: number; specularPower?: number; specularStrength?: number }`
  - `type GlassMaps = { displacement: string | null; specular: string | null; scale: number }`
  - `IOR: number` (1.5)

- [ ] **Step 1: Escrever os testes que falham**

Substitua todo o conteúdo de `app/components/liquid-glass.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import {
  buildRefractionLut,
  convexSquircle,
  createGlassMaps,
  encodeDisplacementChannel,
  getDisplacementMapSize,
  normalizeDisplacementVector,
  refractionMagnitude,
  roundedRectGradient,
  roundedRectSdf,
} from "./liquid-glass";

describe("convexSquircle", () => {
  it("anchors the profile at both ends", () => {
    expect(convexSquircle(0)).toBeCloseTo(0, 6);
    expect(convexSquircle(1)).toBeCloseTo(1, 6);
  });

  it("rises monotonically across the bezel", () => {
    let previous = -1;
    for (let i = 0; i <= 20; i += 1) {
      const value = convexSquircle(i / 20);
      expect(value).toBeGreaterThan(previous);
      previous = value;
    }
  });

  it("stays above the circular profile, giving the softer Apple shoulder", () => {
    const circular = Math.sqrt(1 - (1 - 0.25) ** 2);
    expect(convexSquircle(0.25)).toBeGreaterThan(circular);
  });

  it("clamps input outside the unit range", () => {
    expect(convexSquircle(-3)).toBe(convexSquircle(0));
    expect(convexSquircle(3)).toBe(convexSquircle(1));
  });
});

describe("roundedRectSdf", () => {
  it("is negative at the center", () => {
    expect(roundedRectSdf(0, 0, 50, 20, 10)).toBeLessThan(0);
  });

  it("is zero on a flat edge", () => {
    expect(roundedRectSdf(50, 0, 50, 20, 10)).toBeCloseTo(0, 6);
  });

  it("is positive outside the shape", () => {
    expect(roundedRectSdf(80, 0, 50, 20, 10)).toBeCloseTo(30, 6);
  });

  it("rounds the corner instead of cutting it square", () => {
    // O canto exato do retângulo fica fora da forma arredondada.
    expect(roundedRectSdf(50, 20, 50, 20, 10)).toBeGreaterThan(0);
  });
});

describe("roundedRectGradient", () => {
  it("points outward through the right edge", () => {
    const gradient = roundedRectGradient(45, 0, 50, 20, 10);
    expect(gradient.x).toBeCloseTo(1, 3);
    expect(gradient.y).toBeCloseTo(0, 3);
  });

  it("points outward through the top edge", () => {
    const gradient = roundedRectGradient(0, -15, 50, 20, 10);
    expect(gradient.x).toBeCloseTo(0, 3);
    expect(gradient.y).toBeCloseTo(-1, 3);
  });

  it("points diagonally in the corner", () => {
    const gradient = roundedRectGradient(45, 15, 50, 20, 10);
    expect(gradient.x).toBeGreaterThan(0.3);
    expect(gradient.y).toBeGreaterThan(0.3);
  });
});

describe("refractionMagnitude", () => {
  it("does not bend light where the surface is flat", () => {
    expect(refractionMagnitude(1)).toBeCloseTo(0, 4);
  });

  it("bends hardest at the rim", () => {
    expect(refractionMagnitude(0.02)).toBeGreaterThan(refractionMagnitude(0.5));
    expect(refractionMagnitude(0.5)).toBeGreaterThan(refractionMagnitude(0.9));
  });

  it("bends less as the index of refraction approaches air", () => {
    expect(refractionMagnitude(0.3, 1.05)).toBeLessThan(refractionMagnitude(0.3, 1.9));
  });
});

describe("buildRefractionLut", () => {
  it("produces one finite sample per slot, decreasing inward", () => {
    const lut = buildRefractionLut(16);

    expect(lut).toHaveLength(16);
    for (const value of lut) {
      expect(Number.isFinite(value)).toBe(true);
    }
    expect(lut[0]).toBeGreaterThan(lut[15]);
  });
});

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

describe("getDisplacementMapSize", () => {
  it("keeps compact dimensions unchanged", () => {
    expect(getDisplacementMapSize(320, 56)).toEqual({ width: 320, height: 56 });
  });

  it("caps oversized widths while preserving aspect ratio", () => {
    expect(getDisplacementMapSize(1600, 100)).toEqual({ width: 640, height: 40 });
  });
});

describe("createGlassMaps", () => {
  it("returns empty maps but keeps the geometric scale when rasterization fails", () => {
    const canvas = {
      getContext: vi.fn(() => null),
    } as unknown as HTMLCanvasElement;
    const createElement = vi
      .spyOn(document, "createElement")
      .mockImplementation(() => canvas);

    try {
      const maps = createGlassMaps(320, 56, { bezel: 8, radius: 28 });

      expect(maps.displacement).toBeNull();
      expect(maps.specular).toBeNull();
      // `scale` é geometria pura — sai da LUT e da espessura do bisel, sem
      // depender de canvas. Continua válido mesmo sem conseguir rasterizar.
      expect(maps.scale).toBeGreaterThan(0);
    } finally {
      createElement.mockRestore();
    }
  });

  it("scales the displacement with the bezel thickness", () => {
    const thin = createGlassMaps(320, 56, { bezel: 4, radius: 28 });
    const thick = createGlassMaps(320, 56, { bezel: 16, radius: 28 });

    expect(thick.scale).toBeGreaterThan(thin.scale);
  });
});
```

Nota sobre os dois últimos testes: jsdom não implementa rasterização de canvas — `getContext("2d")` devolve `null`. Logo **os dois** caem no caminho de falha de rasterização, e é por isso que `scale` precisa ser calculado **antes** de qualquer tentativa de rasterizar. `scale` descreve a geometria do vidro (pico da LUT × espessura do bisel), não o resultado do desenho; um `scale` zerado por falha de canvas tornaria os dois testes mutuamente impossíveis. Implemente nessa ordem.

- [ ] **Step 2: Rodar os testes para ver falhar**

Run: `npx vitest run app/components/liquid-glass.test.ts`
Expected: FAIL — imports não resolvidos (`convexSquircle`, `roundedRectSdf`, etc.)

- [ ] **Step 3: Escrever a implementação**

Substitua todo o conteúdo de `app/components/liquid-glass.ts`:

```ts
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
```

- [ ] **Step 4: Rodar os testes para ver passar**

Run: `npx vitest run app/components/liquid-glass.test.ts`
Expected: PASS.

Se `roundedRectGradient` falhar no teste da borda superior, confira o sinal: `py = -15` está acima do centro, e o gradiente deve apontar para cima, ou seja `y` negativo.

- [ ] **Step 5: Ajustar o navbar para a nova API**

`LiquidGlassNavbar.tsx` ainda chama `createDisplacementMapDataUrl`, que não existe mais. Faça só o mínimo para o build voltar a ficar verde — o rebrand é a Task 8.

Na linha 4, troque o import:

```ts
import { createGlassMaps } from "./liquid-glass";
```

E dentro de `updateMap` (linha ~43), troque a chamada:

```ts
const { width, height } = capsule.getBoundingClientRect();
setMapUrl(createGlassMaps(width, height, { bezel: DISPLACEMENT_SCALE, radius: height / 2 }).displacement);
```

- [ ] **Step 6: Rodar a suíte inteira**

Run: `npm test`
Expected: PASS em todos os arquivos. O navbar continua funcional com o mapa novo.

- [ ] **Step 7: Commit**

```bash
git add app/components/liquid-glass.ts app/components/liquid-glass.test.ts app/components/LiquidGlassNavbar.tsx
git commit -m "feat: replace linear bezel with squircle refraction and specular map"
```

---

### Task 4: Superfície de vidro reutilizável

Extrai do navbar a lógica de medir, gerar mapas e injetar filtro, para que hero, navbar e cards compartilhem o efeito. Adiciona a cadeia de filtro completa com especular e a aberração cromática opcional.

**Files:**
- Create: `app/components/GlassSurface.tsx`
- Create: `app/components/GlassSurface.test.tsx`

**Interfaces:**
- Consumes: `createGlassMaps`, `GlassMaps` de `./liquid-glass` (Task 3).
- Produces: `GlassSurface` como default export, com as props:
  - `as?: "div" | "nav" | "section" | "article" | "aside"` (default `"div"`)
  - `radius?: number` (px, default `28`)
  - `bezel?: number` (px, default `16`)
  - `blur?: number` (`stdDeviation`, default `2`)
  - `chromatic?: boolean` (default `false`)
  - `className?: string`
  - `children?: React.ReactNode`
  - mais `id`, `style` e `aria-label`, repassados ao elemento raiz.
  - O elemento raiz sempre recebe a classe `glass-surface`, mais `glass-surface--refracting` quando a refração está ativa.

- [ ] **Step 1: Escrever os testes que falham**

Crie `app/components/GlassSurface.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import GlassSurface from "./GlassSurface";

describe("GlassSurface", () => {
  it("renders its children inside the requested element", () => {
    render(
      <GlassSurface as="section" aria-label="Painel" data-testid="surface">
        <p>Conteúdo</p>
      </GlassSurface>,
    );

    const surface = screen.getByTestId("surface");
    expect(surface.tagName).toBe("SECTION");
    expect(surface).toHaveClass("glass-surface");
    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
  });

  it("stays on the blur fallback when SVG backdrop filters are unsupported", () => {
    vi.stubGlobal("CSS", { supports: vi.fn(() => false) });

    try {
      render(<GlassSurface data-testid="surface">x</GlassSurface>);

      expect(screen.getByTestId("surface")).not.toHaveClass(
        "glass-surface--refracting",
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("does not crash when ResizeObserver is unavailable", () => {
    vi.stubGlobal("CSS", { supports: vi.fn(() => true) });
    vi.stubGlobal("ResizeObserver", undefined);

    try {
      expect(() =>
        render(<GlassSurface data-testid="surface">x</GlassSurface>),
      ).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps the baseline when animation frames cannot be cancelled", () => {
    const requestFrame = vi.fn(() => 1);
    vi.stubGlobal("CSS", { supports: vi.fn(() => true) });
    vi.stubGlobal("requestAnimationFrame", requestFrame);
    vi.stubGlobal("cancelAnimationFrame", undefined);

    try {
      render(<GlassSurface data-testid="surface">x</GlassSurface>);

      expect(requestFrame).not.toHaveBeenCalled();
      expect(screen.getByTestId("surface")).not.toHaveClass(
        "glass-surface--refracting",
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
```

- [ ] **Step 2: Rodar os testes para ver falhar**

Run: `npx vitest run app/components/GlassSurface.test.tsx`
Expected: FAIL — "Failed to resolve import ./GlassSurface"

- [ ] **Step 3: Escrever o componente**

Crie `app/components/GlassSurface.tsx`:

```tsx
"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createGlassMaps, type GlassMaps } from "./liquid-glass";

type GlassElement = "div" | "nav" | "section" | "article" | "aside";

type GlassSurfaceProps = {
  as?: GlassElement;
  radius?: number;
  bezel?: number;
  blur?: number;
  chromatic?: boolean;
  className?: string;
  children?: ReactNode;
  id?: string;
  style?: React.CSSProperties;
  "aria-label"?: string;
  "data-testid"?: string;
};

const EMPTY_MAPS: GlassMaps = { displacement: null, specular: null, scale: 0 };

function supportsRefractionBackdrop(filterId: string) {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("backdrop-filter", `url(#${filterId})`)
  );
}

export default function GlassSurface({
  as = "div",
  radius = 28,
  bezel = 16,
  blur = 2,
  chromatic = false,
  className,
  children,
  id,
  style,
  ...rest
}: GlassSurfaceProps): React.JSX.Element {
  // ElementType afrouxa a checagem de props o bastante para o ref passar
  // por qualquer uma das tags aceitas em `as`.
  const Element = as as React.ElementType;
  const elementRef = useRef<HTMLElement>(null);
  const reactId = useId();
  const filterId = `glass-${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;

  const [maps, setMaps] = useState<GlassMaps>(EMPTY_MAPS);

  useEffect(() => {
    if (
      !supportsRefractionBackdrop(filterId) ||
      typeof requestAnimationFrame !== "function" ||
      typeof cancelAnimationFrame !== "function"
    ) {
      return;
    }

    const element = elementRef.current;
    if (!element) return;

    let frame: number | null = null;
    const updateMaps = () => {
      if (frame !== null) return;

      frame = requestAnimationFrame(() => {
        frame = null;
        const { width, height } = element.getBoundingClientRect();
        if (width === 0 || height === 0) return;
        setMaps(createGlassMaps(width, height, { bezel, radius }));
      });
    };

    updateMaps();

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateMaps);
    observer?.observe(element);

    return () => {
      observer?.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [bezel, radius, filterId]);

  // Sem suporte, o efeito sai cedo e os mapas nunca chegam, então o fallback
  // de blur do CSS permanece. Um estado separado de "tem suporte" exigiria
  // setState síncrono dentro do efeito, que a regra react-hooks/set-state-in-effect
  // do projeto trata como erro. O único setState fica dentro do callback de
  // requestAnimationFrame, que a regra permite.
  const isRefracting = maps.displacement !== null;

  const rootClassName = [
    "glass-surface",
    isRefracting ? "glass-surface--refracting" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const rootStyle = {
    ...style,
    "--glass-radius": `${radius}px`,
    ...(isRefracting ? { backdropFilter: `url(#${filterId})` } : {}),
  } as React.CSSProperties;

  return (
    <>
      <Element
        ref={elementRef}
        id={id}
        className={rootClassName}
        style={rootStyle}
        {...rest}
      >
        {children}
      </Element>
      {isRefracting ? (
        // A classe deixa o SVG absoluto. Sem isso ele vira um item extra de
        // grid/flex no pai e quebra o `place-items: center` do hero e o
        // `space-between` do navbar.
        <svg
          aria-hidden="true"
          focusable="false"
          className="glass-surface__filter"
        >
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feImage href={maps.displacement ?? undefined} result="dmap" />
            {chromatic ? (
              <>
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="dmap"
                  scale={maps.scale * 1.08}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="shifted-red"
                />
                <feColorMatrix
                  in="shifted-red"
                  type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="channel-red"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="dmap"
                  scale={maps.scale}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="shifted-green"
                />
                <feColorMatrix
                  in="shifted-green"
                  type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="channel-green"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="dmap"
                  scale={maps.scale * 0.92}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="shifted-blue"
                />
                <feColorMatrix
                  in="shifted-blue"
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                  result="channel-blue"
                />
                <feBlend
                  in="channel-red"
                  in2="channel-green"
                  mode="screen"
                  result="channel-rg"
                />
                <feBlend
                  in="channel-rg"
                  in2="channel-blue"
                  mode="screen"
                  result="refracted"
                />
              </>
            ) : (
              <feDisplacementMap
                in="SourceGraphic"
                in2="dmap"
                scale={maps.scale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="refracted"
              />
            )}
            <feGaussianBlur
              in="refracted"
              stdDeviation={blur}
              result="blurred"
            />
            <feImage href={maps.specular ?? undefined} result="spec" />
            <feBlend in="blurred" in2="spec" mode="screen" />
          </filter>
        </svg>
      ) : null}
    </>
  );
}
```

- [ ] **Step 4: Rodar os testes para ver passar**

Run: `npx vitest run app/components/GlassSurface.test.tsx`
Expected: PASS, 4 testes.

- [ ] **Step 5: Rodar lint**

Run: `npm run lint`
Expected: **exatamente um** erro, o pré-existente em `LiquidGlassNavbar.tsx:31`
(`react-hooks/set-state-in-effect`). Ele já existia antes deste plano começar e
some na Task 8, quando o navbar vira um componente sem estado.

`GlassSurface.tsx` não pode acrescentar nenhum erro novo. Se o lint apontar
`set-state-in-effect` dentro de `GlassSurface.tsx`, algum `setState` escapou para
o corpo do efeito — o único permitido é o de dentro do callback de
`requestAnimationFrame`.

- [ ] **Step 6: Commit**

```bash
git add app/components/GlassSurface.tsx app/components/GlassSurface.test.tsx
git commit -m "feat: extract reusable GlassSurface with specular and chromatic filter chain"
```

---

### Task 5: Estado das ondas

Matemática da esteira, isolada do WebGL para poder ser testada. Este módulo é a **única** fonte das constantes de onda: o shader da Task 6 as interpola no template string via `glslFloat`, em vez de repetir os números.

**Files:**
- Create: `app/components/hero-ripple.ts`
- Create: `app/components/hero-ripple.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `MAX_SOURCES: 12`, `SPAWN_DISTANCE: 14`, `MAX_SPEED: 2.5`, `MIN_STRENGTH: 0.15`
  - `FREQ: 62`, `WAVE_SPEED: 7.5`, `FALLOFF: 9`, `DECAY: 2.2`, `AMPLITUDE: 0.01`, `IDLE_EPSILON: 0.01`
  - `type RippleSource = { x: number; y: number; birth: number; strength: number }`
  - `type RippleState = { sources: RippleSource[]; next: number; count: number; last: { x: number; y: number; time: number } | null; travelled: number }`
  - `createRippleState(): RippleState`
  - `advanceRipples(state: RippleState, x: number, y: number, now: number): boolean` — muta `state`, devolve `true` se nasceu uma fonte. `now` em milissegundos.
  - `rippleAmplitude(distance: number, ageSeconds: number): number`
  - `totalAmplitude(state: RippleState, nowSeconds: number): number`
  - `glslFloat(value: number): string` — formata um número como literal `float` de GLSL. Necessário porque `62` não é literal válido em GLSL; precisa ser `62.0`.

- [ ] **Step 1: Escrever os testes que falham**

Crie `app/components/hero-ripple.test.ts`:

```ts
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
```

- [ ] **Step 2: Rodar os testes para ver falhar**

Run: `npx vitest run app/components/hero-ripple.test.ts`
Expected: FAIL — "Failed to resolve import ./hero-ripple"

- [ ] **Step 3: Escrever a implementação**

Crie `app/components/hero-ripple.ts`:

```ts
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
```

- [ ] **Step 4: Rodar os testes para ver passar**

Run: `npx vitest run app/components/hero-ripple.test.ts`
Expected: PASS, 10 testes.

- [ ] **Step 5: Commit**

```bash
git add app/components/hero-ripple.ts app/components/hero-ripple.test.ts
git commit -m "feat: add ripple wake state module for the hero"
```

---

### Task 6: Renderizador WebGL do hero

Desenha as duas texturas, a esteira de ondas e o reveal circular num shader só. WebGL1, sem dependências.

**Files:**
- Create: `app/components/HeroRippleCanvas.tsx`
- Create: `app/components/HeroRippleCanvas.test.tsx`

**Interfaces:**
- Consumes: `advanceRipples`, `createRippleState`, `totalAmplitude`, `MAX_SOURCES`, `IDLE_EPSILON` de `./hero-ripple` (Task 5). Texturas `/hero-base.webp` e `/hero-reveal.webp` (Task 1).
- Produces: `HeroRippleCanvas` como default export, props:
  - `revealRadius: number` (px)
  - `feather: number` (px)
  - `onReady?: () => void` — chamado quando o contexto e as duas texturas estão prontos. O hero usa isso para esconder as camadas CSS.
  - Também exporta `isWebglAvailable(): boolean`, consumida pela Task 7.
  - O canvas renderizado carrega `data-testid="hero-ripple-canvas"`.

- [ ] **Step 1: Escrever os testes que falham**

Em jsdom não há WebGL. O teste verifica exatamente isso: o componente não quebra e não chama `onReady`.

Crie `app/components/HeroRippleCanvas.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HeroRippleCanvas, { isWebglAvailable } from "./HeroRippleCanvas";

describe("isWebglAvailable", () => {
  it("reports false when the browser cannot create a WebGL context", () => {
    expect(isWebglAvailable()).toBe(false);
  });
});

describe("HeroRippleCanvas", () => {
  it("renders a decorative canvas without throwing where WebGL is missing", () => {
    expect(() =>
      render(<HeroRippleCanvas revealRadius={180} feather={54} />),
    ).not.toThrow();

    expect(screen.getByTestId("hero-ripple-canvas")).toBeInTheDocument();
  });

  it("never signals readiness without a WebGL context", () => {
    const onReady = vi.fn();
    render(
      <HeroRippleCanvas revealRadius={180} feather={54} onReady={onReady} />,
    );

    expect(onReady).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Rodar os testes para ver falhar**

Run: `npx vitest run app/components/HeroRippleCanvas.test.tsx`
Expected: FAIL — "Failed to resolve import ./HeroRippleCanvas"

- [ ] **Step 3: Escrever o componente**

Crie `app/components/HeroRippleCanvas.tsx`:

```tsx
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

/** Posição de cursor fora de qualquer canvas: nada é revelado. */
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

    // Já chega em espaço y-down vindo do JS, igual a uv. Não inverter de novo.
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

  // Mesmo caso do source: y-down, já compatível com uv.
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

  // Depois do link o programa guarda o que precisa; os objetos de shader
  // podem sair de cena.
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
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
  readyRef.current = onReady;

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
    const textures: WebGLTexture[] = [];
    let textureAspect = 1;
    let ready = false;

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

    // O canvas tem `pointer-events: none`, então os eventos vêm de window.
    // `pointerleave` não borbulha e nunca dispararia em window — a saída do
    // hero é detectada por teste de limites aqui dentro, o que também impede
    // o rastro de continuar nascendo enquanto o ponteiro está nas seções.
    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!inside) {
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

        // Guardar os handles: sem eles a limpeza não consegue liberar ~15 MB
        // de GPU por textura quando o efeito é reconstruído.
        for (const texture of [
          createTexture(gl, base, 0),
          createTexture(gl, reveal, 1),
        ]) {
          if (texture) textures.push(texture);
        }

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
      for (const texture of textures) gl.deleteTexture(texture);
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
```

- [ ] **Step 4: Rodar os testes para ver passar**

Run: `npx vitest run app/components/HeroRippleCanvas.test.tsx`
Expected: PASS, 3 testes.

- [ ] **Step 5: Rodar lint e a suíte inteira**

Run: `npm run lint && npm test`
Expected: sem erros de lint, todos os testes passando.

- [ ] **Step 6: Commit**

```bash
git add app/components/HeroRippleCanvas.tsx app/components/HeroRippleCanvas.test.tsx
git commit -m "feat: render hero ripple wake and circular reveal in WebGL"
```

---

### Task 7: Hero com painel de copy

Junta as peças: canvas quando dá, camadas CSS quando não dá, painel de vidro com a mensagem por cima.

**Files:**
- Modify: `app/components/CircularRevealHero.tsx`
- Modify: `app/components/CircularRevealHero.test.tsx` (acrescentar testes, preservar os existentes)

**Interfaces:**
- Consumes: `HeroRippleCanvas` e `isWebglAvailable` (Task 6), `GlassSurface` (Task 4), `HERO` e `CONTACT` (Task 2), `easeTo`/`relativePoint` de `./hero-motion` (já existe).
- Produces: o hero passa a expor `data-mode="canvas"` ou `data-mode="css"` no elemento raiz `[data-testid="circular-reveal-hero"]`.

- [ ] **Step 1: Acrescentar os testes que falham**

Adicione ao final de `app/components/CircularRevealHero.test.tsx`, **sem remover nada do que já existe**:

```tsx
describe("CircularRevealHero glass panel", () => {
  it("announces the product promise as the page heading", () => {
    render(<CircularRevealHero />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Pare de correr atrás da informação/,
      }),
    ).toBeInTheDocument();
  });

  it("sends the primary CTA to WhatsApp and the secondary one to the app", () => {
    render(<CircularRevealHero />);

    expect(
      screen.getByRole("link", { name: /Falar no WhatsApp/ }),
    ).toHaveAttribute("href", "https://wa.me/5545999785734");
    expect(
      screen.getByRole("link", { name: /Ver o Trend Hunter/ }),
    ).toHaveAttribute("href", "https://trend-hunter-seven.vercel.app");
  });

  it("stays on the CSS reveal where WebGL is unavailable", () => {
    render(<CircularRevealHero />);

    expect(screen.getByTestId("circular-reveal-hero")).toHaveAttribute(
      "data-mode",
      "css",
    );
  });
});
```

Confira o topo do arquivo: se `describe`, `it` ou `expect` ainda não estiverem importados de `vitest`, ou `render`/`screen` de `@testing-library/react`, acrescente aos imports existentes.

- [ ] **Step 2: Rodar os testes para ver falhar**

Run: `npx vitest run app/components/CircularRevealHero.test.tsx`
Expected: FAIL nos três testes novos — não há heading nível 1, nem links, nem `data-mode`. Os testes antigos continuam passando.

- [ ] **Step 3: Alterar o componente**

Em `app/components/CircularRevealHero.tsx`:

Acrescente aos imports do topo:

```tsx
import { useState, useSyncExternalStore } from "react";
import GlassSurface from "./GlassSurface";
import HeroRippleCanvas, { isWebglAvailable } from "./HeroRippleCanvas";
import { CONTACT, HERO } from "./site-content";
```

`useState` e `useSyncExternalStore` devem entrar no import de `react` que já
existe, não em um import duplicado.

Logo abaixo de `const SETTLE_EPSILON = 0.1;` acrescente:

```tsx
const REVEAL_FEATHER = 54;

// Detecção client-only via useSyncExternalStore. Um useEffect com
// setState no corpo violaria react-hooks/set-state-in-effect, e o
// snapshot de servidor `false` evita divergência de hidratação.
const subscribeToNothing = () => () => {};
const readCanvasSupport = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  isWebglAvailable();
const readServerCanvasSupport = () => false;
```

Dentro do componente, junto às outras refs, acrescente:

```tsx
const useCanvas = useSyncExternalStore(
  subscribeToNothing,
  readCanvasSupport,
  readServerCanvasSupport,
);
const [canvasReady, setCanvasReady] = useState(false);
```

`setCanvasReady` é chamado pelo `onReady` do canvas, que dispara de dentro de
uma promise — callback, não corpo de efeito. O lint aceita.

No JSX de retorno, substitua o bloco `<section>` inteiro por:

```tsx
return (
  <section
    ref={heroRef}
    id="top"
    aria-label="Trend Hunter"
    className="reveal-hero"
    data-testid="circular-reveal-hero"
    data-mode={canvasReady ? "canvas" : "css"}
    style={initialStyle}
    onPointerEnter={handlePointerEnter}
    onPointerMove={handlePointerMove}
    onPointerLeave={handlePointerLeave}
    onPointerDown={handlePointerDown}
  >
    <div className="hero-image hero-image--base" role="presentation" />
    <div className="hero-image hero-image--reveal" role="presentation" />
    {useCanvas ? (
      <HeroRippleCanvas
        revealRadius={OPEN_RADIUS}
        feather={REVEAL_FEATHER}
        onReady={() => setCanvasReady(true)}
      />
    ) : null}

    <GlassSurface
      className="hero-panel"
      radius={36}
      bezel={22}
      blur={3}
      chromatic
    >
      <p className="hero-panel__eyebrow">{HERO.eyebrow}</p>
      <h1 className="hero-panel__title">{HERO.title}</h1>
      <p className="hero-panel__subtitle">{HERO.subtitle}</p>
      <p className="hero-panel__support">{HERO.support}</p>
      <div className="hero-panel__actions">
        <a
          className="button button--primary"
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer noopener"
        >
          {HERO.primaryCta}
        </a>
        <a
          className="button button--ghost"
          href={CONTACT.app}
          target="_blank"
          rel="noreferrer noopener"
        >
          {HERO.secondaryCta} →
        </a>
      </div>
    </GlassSurface>
  </section>
);
```

- [ ] **Step 4: Rodar os testes para ver passar**

Run: `npx vitest run app/components/CircularRevealHero.test.tsx`
Expected: PASS — os testes antigos e os três novos.

Se algum teste antigo quebrar por causa do `aria-label`, ele mudou de "Experiência de abertura" para "Trend Hunter". Atualize a expectativa do teste antigo, não o componente.

- [ ] **Step 5: Commit**

```bash
git add app/components/CircularRevealHero.tsx app/components/CircularRevealHero.test.tsx
git commit -m "feat: add glass copy panel and WebGL ripple mount to the hero"
```

---

### Task 8: Navegação Trend Hunter

Rebrand do navbar e migração para `GlassSurface`, eliminando a duplicação de lógica de vidro.

**Files:**
- Modify: `app/components/LiquidGlassNavbar.tsx` (reescrita completa)
- Modify: `app/components/LiquidGlassNavbar.test.tsx` (reescrita completa)

**Interfaces:**
- Consumes: `GlassSurface` (Task 4), `BRAND` e `CONTACT` (Task 2).
- Produces: nada consumido por outras tarefas.

- [ ] **Step 1: Reescrever o teste**

Substitua todo o conteúdo de `app/components/LiquidGlassNavbar.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LiquidGlassNavbar from "./LiquidGlassNavbar";

describe("LiquidGlassNavbar", () => {
  it("renders an accessible landmark carrying the Trend Hunter brand", () => {
    render(<LiquidGlassNavbar />);

    expect(
      screen.getByRole("navigation", { name: "Navegação principal" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "TREND HUNTER" }),
    ).toHaveAttribute("href", "#top");
  });

  it("anchors every section link to a section on the page", () => {
    render(<LiquidGlassNavbar />);

    expect(screen.getByRole("link", { name: "Problema" })).toHaveAttribute(
      "href",
      "#problema",
    );
    expect(screen.getByRole("link", { name: "Recursos" })).toHaveAttribute(
      "href",
      "#recursos",
    );
    expect(
      screen.getByRole("link", { name: "Como funciona" }),
    ).toHaveAttribute("href", "#como");
  });

  it("points the navbar CTA straight at WhatsApp", () => {
    render(<LiquidGlassNavbar />);

    expect(screen.getByRole("link", { name: "Falar agora" })).toHaveAttribute(
      "href",
      "https://wa.me/5545999785734",
    );
  });
});
```

- [ ] **Step 2: Rodar o teste para ver falhar**

Run: `npx vitest run app/components/LiquidGlassNavbar.test.tsx`
Expected: FAIL — a marca ainda é "LUMEN" e as âncoras ainda são `#vision`, `#features`, `#experience`.

- [ ] **Step 3: Reescrever o componente**

Substitua todo o conteúdo de `app/components/LiquidGlassNavbar.tsx`:

```tsx
import GlassSurface from "./GlassSurface";
import { BRAND, CONTACT } from "./site-content";

export default function LiquidGlassNavbar(): React.JSX.Element {
  return (
    <div className="liquid-glass-navbar">
      <GlassSurface
        as="nav"
        aria-label="Navegação principal"
        className="liquid-glass-navbar__capsule"
        radius={999}
        bezel={14}
        blur={2}
        data-testid="liquid-glass-navbar"
      >
        <a className="liquid-glass-navbar__brand" href="#top">
          {BRAND.name}
        </a>
        <div className="liquid-glass-navbar__links">
          {BRAND.nav.map((entry) => (
            <a key={entry.href} href={entry.href}>
              {entry.label}
            </a>
          ))}
        </div>
        <a
          className="liquid-glass-navbar__cta"
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer noopener"
        >
          {BRAND.ctaLabel}
        </a>
      </GlassSurface>
    </div>
  );
}
```

O `"use client"` sai: o navbar virou um componente sem estado. O `GlassSurface` é que carrega a diretiva.

- [ ] **Step 4: Rodar o teste para ver passar**

Run: `npx vitest run app/components/LiquidGlassNavbar.test.tsx`
Expected: PASS, 3 testes.

- [ ] **Step 5: Confirmar que a marca antiga sumiu do componente**

Run: `npx tsc --noEmit`
Expected: sem erros de tipo.

- [ ] **Step 6: Commit**

```bash
git add app/components/LiquidGlassNavbar.tsx app/components/LiquidGlassNavbar.test.tsx
git commit -m "feat: rebrand navbar to Trend Hunter on top of GlassSurface"
```

---

### Task 9: Seções do produto

Substitui a copy de estúdio pelas três seções do produto mais o CTA final.

**Files:**
- Modify: `app/components/LandingSections.tsx` (reescrita completa)
- Modify: `app/components/LandingSections.test.tsx` (reescrita completa)

**Interfaces:**
- Consumes: `GlassSurface` (Task 4), `PROBLEM`, `PILLARS`, `HOW`, `FINAL_CTA`, `CONTACT` (Task 2).
- Produces: as âncoras `#problema`, `#recursos`, `#como` e `#contato`, referenciadas pelo navbar da Task 8.

- [ ] **Step 1: Reescrever o teste**

Substitua todo o conteúdo de `app/components/LandingSections.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingSections from "./LandingSections";

describe("LandingSections", () => {
  it("contrasts the current pain with the product outcome", () => {
    render(<LandingSections />);

    const section = screen.getByTestId("landing-section-problema");
    expect(section).toHaveAttribute("id", "problema");
    expect(screen.getByText("Hoje")).toBeInTheDocument();
    expect(screen.getByText("Com o Trend Hunter")).toBeInTheDocument();
  });

  it("presents the four product pillars", () => {
    render(<LandingSections />);

    expect(screen.getByTestId("landing-section-recursos")).toHaveAttribute(
      "id",
      "recursos",
    );
    expect(
      screen.getByRole("heading", { name: "Conteúdo viral" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Preços e concorrência" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Informação sob medida" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Automação de tarefas" }),
    ).toBeInTheDocument();
  });

  it("walks through the three steps in order", () => {
    render(<LandingSections />);

    const steps = screen
      .getByTestId("landing-section-como")
      .querySelectorAll("li");

    expect(steps).toHaveLength(3);
    expect(steps[0]).toHaveTextContent("Você define o critério");
    expect(steps[2]).toHaveTextContent("O alerta chega explicado");
  });

  it("closes with a WhatsApp CTA", () => {
    render(<LandingSections />);

    const cta = screen
      .getByTestId("landing-section-contato")
      .querySelector('a[href^="https://wa.me/"]');

    expect(cta).toHaveAttribute("href", "https://wa.me/5545999785734");
  });

  it("hides the Telegram CTA while no channel link exists", () => {
    render(<LandingSections />);

    expect(
      screen.queryByRole("link", { name: /Telegram/ }),
    ).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Rodar o teste para ver falhar**

Run: `npx vitest run app/components/LandingSections.test.tsx`
Expected: FAIL — as seções ainda são `#vision`, `#features`, `#experience`, `#contact`.

- [ ] **Step 3: Reescrever o componente**

Substitua todo o conteúdo de `app/components/LandingSections.tsx`:

```tsx
import GlassSurface from "./GlassSurface";
import { CONTACT, FINAL_CTA, HOW, PILLARS, PROBLEM } from "./site-content";

export default function LandingSections(): React.JSX.Element {
  return (
    <>
      <section
        id="problema"
        className="landing-section"
        data-testid="landing-section-problema"
      >
        <header className="landing-section__header">
          <p className="landing-section__eyebrow">{PROBLEM.eyebrow}</p>
          <h2 className="landing-section__title">{PROBLEM.title}</h2>
        </header>
        <div className="problem-grid">
          <GlassSurface className="problem-card problem-card--before">
            <h3>{PROBLEM.before.title}</h3>
            <ul>
              {PROBLEM.before.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </GlassSurface>
          <GlassSurface className="problem-card problem-card--after">
            <h3>{PROBLEM.after.title}</h3>
            <ul>
              {PROBLEM.after.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </GlassSurface>
        </div>
      </section>

      <section
        id="recursos"
        className="landing-section"
        data-testid="landing-section-recursos"
      >
        <header className="landing-section__header">
          <p className="landing-section__eyebrow">{PILLARS.eyebrow}</p>
          <h2 className="landing-section__title">{PILLARS.title}</h2>
        </header>
        <div className="pillar-grid">
          {PILLARS.items.map((pillar) => (
            <GlassSurface
              key={pillar.title}
              as="article"
              className="pillar-card"
            >
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
            </GlassSurface>
          ))}
        </div>
      </section>

      <section
        id="como"
        className="landing-section"
        data-testid="landing-section-como"
      >
        <header className="landing-section__header">
          <p className="landing-section__eyebrow">{HOW.eyebrow}</p>
          <h2 className="landing-section__title">{HOW.title}</h2>
        </header>
        <ol className="step-list">
          {HOW.steps.map((step) => (
            <li key={step.number} className="step-list__item">
              <span className="step-list__number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="contato"
        className="landing-section landing-section--final"
        data-testid="landing-section-contato"
      >
        <GlassSurface className="final-cta" radius={36} bezel={22}>
          <h2 className="landing-section__title">{FINAL_CTA.title}</h2>
          <p>{FINAL_CTA.body}</p>
          <div className="final-cta__actions">
            <a
              className="button button--primary"
              href={CONTACT.whatsapp}
              target="_blank"
              rel="noreferrer noopener"
            >
              {FINAL_CTA.whatsappLabel}
            </a>
            {CONTACT.telegram ? (
              <a
                className="button button--ghost"
                href={CONTACT.telegram}
                target="_blank"
                rel="noreferrer noopener"
              >
                {FINAL_CTA.telegramLabel}
              </a>
            ) : null}
          </div>
        </GlassSurface>
      </section>
    </>
  );
}
```

- [ ] **Step 4: Rodar o teste para ver passar**

Run: `npx vitest run app/components/LandingSections.test.tsx`
Expected: PASS, 5 testes.

- [ ] **Step 5: Commit**

```bash
git add app/components/LandingSections.tsx app/components/LandingSections.test.tsx
git commit -m "feat: replace placeholder sections with Trend Hunter product copy"
```

---

### Task 10: Tipografia, estilo e metadata

Última tarefa: dá forma visual a tudo que as anteriores construíram. Sem ela as classes novas (`glass-surface`, `hero-panel`, `pillar-grid`, `button`) não têm estilo nenhum.

**Files:**
- Modify: `app/globals.css` (reescrita completa)
- Modify: `app/layout.tsx`
- Modify: `app/page.test.tsx`

**Interfaces:**
- Consumes: todas as classes emitidas pelas Tasks 4, 7, 8 e 9; a fonte da Task 1.
- Produces: nada.

- [ ] **Step 1: Atualizar o teste da página**

Substitua todo o conteúdo de `app/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page from "./page";

describe("Page", () => {
  it("composes the navbar, the hero and every product section", () => {
    render(<Page />);

    expect(screen.getByTestId("liquid-glass-navbar")).toBeInTheDocument();
    expect(screen.getByTestId("circular-reveal-hero")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-problema")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-recursos")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-como")).toBeInTheDocument();
    expect(screen.getByTestId("landing-section-contato")).toBeInTheDocument();
  });

  it("keeps a single level-one heading for the page", () => {
    render(<Page />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Rodar o teste**

Run: `npx vitest run app/page.test.tsx`
Expected: PASS — as Tasks 7, 8 e 9 já entregaram esses elementos. Se falhar, uma delas ficou incompleta; resolva antes de seguir.

- [ ] **Step 3: Atualizar o layout**

Substitua todo o conteúdo de `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trend Hunter — Pare de correr atrás da informação",
  description:
    "IA que vasculha a internet 24 horas por dia, filtra pelo seu critério e te avisa com a análise pronta. Conteúdo viral, preços, notícias e automação em um só alerta.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <link
          rel="preload"
          href="/fonts/inter-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {children}
      </body>
    </html>
  );
}
```

React 19 iça o `<link rel="preload">` para o `<head>` sozinho.

- [ ] **Step 4: Reescrever o CSS**

Substitua todo o conteúdo de `app/globals.css`:

```css
@layer reset, page;

@layer reset {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html,
  body {
    min-height: 100%;
    margin: 0;
  }

  body {
    background: #070311;
    overflow-x: hidden;
    overflow-y: auto;
  }

  h1,
  h2,
  h3,
  p,
  ul,
  ol {
    margin: 0;
  }

  ul,
  ol {
    padding: 0;
    list-style: none;
  }
}

@font-face {
  font-family: "Inter Variable";
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url("/fonts/inter-latin-wght-normal.woff2") format("woff2-variations");
}

@layer page {
  :root {
    --ink: #f7f5ff;
    --ink-dim: rgb(247 245 255 / 68%);
    --surface: #0b0620;
    --accent: #8959ff;
    --glass-radius: 28px;

    --font-sans: "Inter Variable", -apple-system, BlinkMacSystemFont, system-ui,
      sans-serif;
    --step-display: clamp(2.6rem, 6vw, 5.5rem);
    --step-title: clamp(1.9rem, 3.6vw, 3rem);
    --step-lead: clamp(1.1rem, 2vw, 1.5rem);
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    color: var(--ink);
    font-family: var(--font-sans);
    font-size: 1rem;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  .landing-page {
    min-height: 100svh;
  }

  /* --- Tipografia ---------------------------------------------------- */

  .hero-panel__title {
    font-size: var(--step-display);
    font-weight: 700;
    line-height: 1.02;
    letter-spacing: -0.03em;
    text-wrap: balance;
  }

  .landing-section__title {
    max-width: 20ch;
    font-size: var(--step-title);
    font-weight: 650;
    line-height: 1.1;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  .hero-panel__subtitle {
    font-size: var(--step-lead);
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--ink-dim);
  }

  .hero-panel__eyebrow,
  .landing-section__eyebrow {
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgb(179 156 255 / 92%);
  }

  .hero-panel__support,
  .pillar-card p,
  .step-list__item p,
  .problem-card li,
  .final-cta p {
    max-width: 62ch;
    color: var(--ink-dim);
  }

  .step-list__number {
    font-variant-numeric: tabular-nums;
    font-size: 0.95rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: rgb(179 156 255 / 92%);
  }

  .pillar-card h3,
  .problem-card h3,
  .step-list__item h3 {
    font-size: 1.15rem;
    font-weight: 620;
    letter-spacing: -0.015em;
  }

  /* --- Superfície de vidro -------------------------------------------- */

  .glass-surface {
    position: relative;
    overflow: hidden;
    border: 1px solid rgb(255 255 255 / 22%);
    border-radius: var(--glass-radius);
    background: rgb(255 255 255 / 7%);
    isolation: isolate;
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 30%),
      inset 0 -1px 0 rgb(255 255 255 / 8%),
      0 1rem 3rem rgb(3 0 16 / 34%);
    /* Fallback universal. Chromium sobrescreve com o filtro SVG inline. */
    backdrop-filter: blur(16px) saturate(150%);
    -webkit-backdrop-filter: blur(16px) saturate(150%);
  }

  .glass-surface::before {
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    background: linear-gradient(
      160deg,
      rgb(232 244 255 / 26%),
      transparent 46%
    );
    content: "";
    pointer-events: none;
  }

  .glass-surface > * {
    position: relative;
    z-index: 1;
  }

  /*
   * O SVG do filtro é irmão da superfície. Absoluto para não virar item de
   * grid/flex no contêiner pai.
   */
  .glass-surface__filter {
    position: absolute;
    width: 0;
    height: 0;
    pointer-events: none;
  }

  /* --- Botões ---------------------------------------------------------- */

  .button {
    display: inline-flex;
    align-items: center;
    padding: 0.85rem 1.35rem;
    border: 1px solid transparent;
    border-radius: 999px;
    color: #fff;
    font-size: 0.95rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    text-decoration: none;
    transition: transform 160ms ease, background-color 160ms ease;
  }

  .button:hover {
    transform: translateY(-1px);
  }

  .button--primary {
    background: var(--accent);
    box-shadow: 0 0.75rem 2rem rgb(137 89 255 / 38%);
  }

  .button--primary:hover {
    background: #9a70ff;
  }

  .button--ghost {
    border-color: rgb(255 255 255 / 30%);
    background: rgb(255 255 255 / 8%);
  }

  .button--ghost:hover {
    background: rgb(255 255 255 / 14%);
  }

  /* --- Navbar ---------------------------------------------------------- */

  .liquid-glass-navbar {
    position: fixed;
    inset: 1rem 0 auto;
    z-index: 10;
    display: grid;
    justify-items: center;
    pointer-events: none;
  }

  .liquid-glass-navbar__capsule {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    width: min(92vw, 72rem);
    min-height: 3.5rem;
    padding: 0.5rem 0.6rem 0.5rem 1.25rem;
    pointer-events: auto;
  }

  .liquid-glass-navbar__capsule a {
    color: #fff;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    text-decoration: none;
    white-space: nowrap;
  }

  .liquid-glass-navbar__brand {
    letter-spacing: 0.16em;
  }

  .liquid-glass-navbar__links {
    display: flex;
    gap: clamp(0.75rem, 2vw, 2rem);
  }

  .liquid-glass-navbar__links a {
    color: var(--ink-dim);
    transition: color 160ms ease;
  }

  .liquid-glass-navbar__links a:hover {
    color: #fff;
  }

  .liquid-glass-navbar__cta {
    padding: 0.65rem 1.1rem;
    border-radius: 999px;
    background: rgb(255 255 255 / 14%);
  }

  /* --- Hero ------------------------------------------------------------ */

  .reveal-hero {
    --reveal-x: 50%;
    --reveal-y: 50%;
    --reveal-radius: 0px;
    position: relative;
    display: grid;
    place-items: center;
    width: 100%;
    height: 100svh;
    overflow: hidden;
    isolation: isolate;
    background: #070311;
    touch-action: pan-y;
  }

  .hero-image,
  .hero-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    user-select: none;
  }

  .hero-image {
    background-position: center;
    background-repeat: no-repeat;
    background-size: cover;
  }

  .hero-image--base {
    z-index: 0;
    background-image: url("/hero-base.webp");
  }

  .hero-image--reveal {
    z-index: 1;
    background-image: url("/hero-reveal.webp");
    opacity: 0;
  }

  .hero-canvas {
    z-index: 2;
  }

  /* Quando o canvas assume, as camadas CSS saem de cena. */
  .reveal-hero[data-mode="canvas"] .hero-image {
    opacity: 0;
  }

  @supports ((mask-image: radial-gradient(circle, #000, transparent)) or
    (-webkit-mask-image: radial-gradient(circle, #000, transparent))) {
    .reveal-hero[data-mode="css"] .hero-image--reveal {
      opacity: 1;
      -webkit-mask-image: radial-gradient(
        circle at var(--reveal-x) var(--reveal-y),
        #000 0,
        #000 max(0px, calc(var(--reveal-radius) - 54px)),
        rgb(0 0 0 / 0.76) max(0px, calc(var(--reveal-radius) - 34px)),
        transparent var(--reveal-radius)
      );
      mask-image: radial-gradient(
        circle at var(--reveal-x) var(--reveal-y),
        #000 0,
        #000 max(0px, calc(var(--reveal-radius) - 54px)),
        rgb(0 0 0 / 0.76) max(0px, calc(var(--reveal-radius) - 34px)),
        transparent var(--reveal-radius)
      );
    }
  }

  .hero-panel {
    z-index: 3;
    display: grid;
    gap: 1rem;
    width: min(90vw, 44rem);
    padding: clamp(1.75rem, 4vw, 3rem);
    text-align: center;
    justify-items: center;
    /* A ondulação precisa receber o ponteiro por baixo do painel. */
    pointer-events: none;
  }

  .hero-panel__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    justify-content: center;
    margin-top: 0.5rem;
    pointer-events: auto;
  }

  /* --- Seções ----------------------------------------------------------- */

  .landing-section {
    display: grid;
    align-content: center;
    gap: clamp(1.75rem, 4vw, 3rem);
    min-height: 76svh;
    padding: clamp(4rem, 9vw, 8rem) max(4vw, calc((100vw - 72rem) / 2));
    scroll-margin-top: 6rem;
    background:
      radial-gradient(circle at 14% 18%, rgb(80 167 255 / 20%), transparent 40%),
      radial-gradient(circle at 86% 78%, rgb(224 58 255 / 18%), transparent 44%),
      var(--surface);
  }

  .landing-section__header {
    display: grid;
    gap: 0.75rem;
  }

  .problem-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .problem-card {
    display: grid;
    gap: 1rem;
    align-content: start;
    padding: clamp(1.5rem, 3vw, 2.25rem);
  }

  .problem-card ul {
    display: grid;
    gap: 0.75rem;
  }

  .problem-card li {
    padding-left: 1.5rem;
    background-position: 0 0.6rem;
    background-repeat: no-repeat;
  }

  .problem-card--before li::before {
    margin-left: -1.5rem;
    padding-right: 0.75rem;
    color: rgb(255 138 138 / 90%);
    content: "×";
  }

  .problem-card--after li::before {
    margin-left: -1.5rem;
    padding-right: 0.75rem;
    color: rgb(126 231 178 / 90%);
    content: "→";
  }

  .pillar-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .pillar-card {
    display: grid;
    gap: 0.75rem;
    align-content: start;
    padding: clamp(1.5rem, 3vw, 2rem);
  }

  .step-list {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .step-list__item {
    display: grid;
    gap: 0.6rem;
    align-content: start;
    padding-top: 1.25rem;
    border-top: 1px solid rgb(255 255 255 / 20%);
  }

  .landing-section--final {
    min-height: 60svh;
    place-items: center;
  }

  .final-cta {
    display: grid;
    gap: 1rem;
    justify-items: center;
    width: min(90vw, 44rem);
    padding: clamp(2rem, 5vw, 3.5rem);
    text-align: center;
  }

  .final-cta__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    justify-content: center;
    margin-top: 0.5rem;
  }

  /* --- Responsivo -------------------------------------------------------- */

  @media (max-width: 860px) {
    .problem-grid,
    .pillar-grid,
    .step-list {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 700px) {
    .liquid-glass-navbar__capsule {
      gap: 0.75rem;
      padding-left: 1rem;
    }

    .liquid-glass-navbar__links {
      min-width: 0;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .liquid-glass-navbar__links::-webkit-scrollbar {
      display: none;
    }

    .landing-section {
      padding-inline: 1.25rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    .button:hover {
      transform: none;
    }

    .glass-surface,
    .landing-section,
    .landing-section * {
      transition: none !important;
      animation: none !important;
    }
  }
}
```

- [ ] **Step 5: Rodar a suíte inteira e o lint**

Run: `npm test && npm run lint`
Expected: tudo passando, sem avisos de lint.

- [ ] **Step 6: Confirmar que a marca antiga desapareceu**

Run: `npx tsc --noEmit`
Expected: sem erros.

Depois procure resquícios da marca placeholder no código-fonte:

Use a ferramenta Grep com `pattern: "LUMEN|lumen.studio|Veil of Eyes"`, `path: "app"`.
Expected: nenhum resultado. Se aparecer algo, remova antes de commitar.

- [ ] **Step 7: Subir a aplicação e conferir no navegador**

Run: `npm run dev`

Abra em um navegador Chromium e confirme, nesta ordem:

1. A fonte carregou — os títulos têm tracking apertado, não parecem Arial.
2. Passar o mouse pelo hero deixa um rastro de ondas que decai atrás do cursor.
3. O reveal circular continua acontecendo sob o cursor.
4. O painel do hero e a cápsula do navbar distorcem o que está atrás, não apenas borram.
5. Os CTAs abrem `wa.me/5545999785734`.
6. Não existe nenhum botão de Telegram.

Depois abra em Safari ou Firefox e confirme que o vidro cai no blur sem quebrar o layout, e que o hero continua funcionando pelo reveal CSS.

Encerre o servidor ao terminar.

- [ ] **Step 8: Commit**

```bash
git add app/globals.css app/layout.tsx app/page.test.tsx
git commit -m "feat: add Inter Variable typography and Trend Hunter visual system"
```

---

## Pendências registradas

Fora do escopo deste plano, anotadas para depois:

- Preencher `CONTACT.telegram` em `app/components/site-content.ts` com o link real do canal. O botão passa a aparecer sozinho.
- Remover `public/hero-base.jpg` e `public/hero-reveal.jpg`, que deixaram de ser referenciados. Sair do histórico do git exige reescrita — decisão separada.
- Seção de preço, quando os planos existirem.
