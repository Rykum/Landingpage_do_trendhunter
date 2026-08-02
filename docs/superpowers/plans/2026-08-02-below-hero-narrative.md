# Narrativa abaixo da hero — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir as quatro seções genéricas abaixo da hero por oito capítulos narrativos derivados da linguagem visual da hero, com o alerta real do Telegram como peça central.

**Architecture:** Conteúdo puro em `site-content.ts`; matemática de scroll em funções puras testáveis (`motion/scroll-motion.ts`); carga do GSAP isolada num único hook (`motion/useGsap.ts`) que devolve `null` sob movimento reduzido; onze componentes de apresentação em `app/components/sections/`, compostos por `LandingSections.tsx`. Todo componente renderiza o estado final quando não há GSAP — a animação nunca é pré-requisito para ler.

**Tech Stack:** React 19 (RSC via vinext/Next 16), TypeScript 5.9, CSS vanilla em `@layer`, GSAP 3.15 + ScrollTrigger (carga dinâmica), Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-08-02-below-hero-narrative-design.md`

## Global Constraints

- **A hero não é tocada.** Nenhuma alteração em `CircularRevealHero.tsx`, `HeroRippleCanvas.tsx`, `hero-ripple.ts`, `hero-motion.ts`, `LiquidGlassNavbar.tsx`, `GlassSurface.tsx`, `liquid-glass.ts`, nem nas regras CSS de hero/navbar/vidro/botões. Os valores computados dessas regras permanecem idênticos.
- **Nenhum dado inventado.** Números, métricas, depoimentos e nomes de clientes só entram se estiverem no spec como conteúdo verificado. Campos indisponíveis ficam `null` com comentário `TODO` e **não renderizam marcação nenhuma** — mesmo padrão já usado por `CONTACT.telegram`.
- **Nenhum WebGL novo.** A hero já mantém um contexto GL vivo. Abaixo da dobra: apenas DOM e SVG.
- **Só `transform` e `opacity` animam.** Nunca `width`, `height`, `top`, `left`, `filter` ou `background`.
- **Todo conteúdo nasce no DOM em ordem de leitura.** Nenhum texto começa em `display: none`, `visibility: hidden` ou `hidden`. Animações partem de `opacity` reduzida e `transform` deslocado — nunca de ausência.
- **`prefers-reduced-motion: reduce` desliga tudo:** scrub, pin, autoavanço e respiração. A página exibe os estados finais.
- **Zero imagem nova.** As íris são SVG inline. `public/trendhunter.jpeg` é aberto sob demanda em nova aba, nunca embutido na composição.
- **Versões fixadas sem intervalo** em `package.json`, como todo o resto do arquivo (`"gsap": "3.15.0"`, não `^3.15.0`).
- **Copy em português do Brasil.** Textos literais exatamente como escritos neste plano.
- **Links externos** sempre com `target="_blank"` e `rel="noreferrer noopener"`.
- Rodar `npm run lint` e `npm test` antes de cada commit. Ambos precisam passar.

## Estrutura de arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| `app/components/site-content.ts` | *(modificar)* Copy e links. Dados puros, zero DOM. |
| `app/components/motion/scroll-motion.ts` | *(criar)* Funções puras: progresso de scroll → estado. |
| `app/components/motion/useGsap.ts` | *(criar)* Carga dinâmica do GSAP + porta de movimento reduzido. |
| `app/components/sections/SignalWatch.tsx` | *(criar)* 0 · transição |
| `app/components/sections/NoiseField.tsx` | *(criar)* 1 · problema |
| `app/components/sections/AlertCard.tsx` | *(criar)* Peça do alerta, reutilizável |
| `app/components/sections/AlertShowcase.tsx` | *(criar)* 2 · demonstração |
| `app/components/sections/PillarOrbit.tsx` | *(criar)* 3 · recursos |
| `app/components/sections/SignalRoute.tsx` | *(criar)* 4 · processo |
| `app/components/sections/Dossier.tsx` | *(criar)* 5 · prova |
| `app/components/sections/Objections.tsx` | *(criar)* 6 · objeções |
| `app/components/sections/FinalCall.tsx` | *(criar)* 7 · CTA |
| `app/components/sections/SiteFooter.tsx` | *(criar)* Rodapé |
| `app/components/LandingSections.tsx` | *(modificar)* Composição apenas. |
| `app/styles/sections.css` | *(criar)* CSS das seções, dentro de `@layer sections`. |
| `app/globals.css` | *(modificar)* Tokens novos, declaração de camadas, remoção do CSS das seções antigas. |
| `test/reduced-motion.ts` | *(criar)* Helper de teste que força movimento reduzido. |

Testes ficam colocados ao lado de cada arquivo (`X.test.tsx` junto de `X.tsx`), como no resto do projeto.

---

### Task 1: Fundação — tokens, camada de seções e limpeza do CSS antigo

Estabelece o vocabulário visual e abre espaço para as novas seções. Ao fim desta task a página perde o estilo das seções antigas de propósito: elas ficam sem formatação até serem substituídas, o que é visível e esperado.

**Files:**
- Create: `app/styles/sections.css`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: nada.
- Produces: tokens CSS `--night`, `--surface-2`, `--ink-faint`, `--signal-hot`, `--signal-cool`, `--hairline`, `--hairline-strong`, `--step-mega`, `--step-quote`, `--step-label`, `--rail`, `--rhythm`, `--ease-signal`, `--dur-fast`, `--dur-mid`, `--dur-slow`. Classes utilitárias `.section`, `.section__inner`, `.section__eyebrow`, `.section__title`, `.section__lead`, `.section__body`.

- [ ] **Step 1: Adicionar os tokens novos ao `:root` do `globals.css`**

Em `app/globals.css`, dentro de `@layer page`, no bloco `:root` (linha ~47), acrescentar após `--glass-radius: 28px;`:

```css
    --night: #050210;
    --surface-2: #100827;
    --ink-faint: rgb(247 245 255 / 42%);
    --signal-hot: #ff2f9c;
    --signal-cool: #4fc8ff;
    --hairline: rgb(255 255 255 / 10%);
    --hairline-strong: rgb(255 255 255 / 18%);

    --rail: max(5vw, calc((100vw - 76rem) / 2));
    --rhythm: clamp(5rem, 12vh, 9rem);

    --ease-signal: cubic-bezier(0.22, 0.61, 0.36, 1);
    --dur-fast: 160ms;
    --dur-mid: 420ms;
    --dur-slow: 900ms;
```

E, junto das escalas tipográficas existentes (após `--step-lead`):

```css
    --step-mega: clamp(3rem, 11vw, 9rem);
    --step-quote: clamp(1.5rem, 3vw, 2.4rem);
    --step-label: 0.78rem;
```

- [ ] **Step 2: Declarar a camada `sections` e importar o arquivo**

Substituir a linha 1 do `app/globals.css`:

```css
@layer reset, page;
```

por:

```css
@layer reset, page, sections;
@import "./styles/sections.css";
```

A especificação de CSS permite `@import` depois de uma declaração `@layer`, e o `@tailwindcss/postcss` já resolve o `@import` no build. A camada `sections` fica acima de `page` na cascata, então nunca disputa especificidade com a hero.

- [ ] **Step 3: Renomear as classes de seção na tipografia base**

No bloco de tipografia do `globals.css`:

1. Trocar `.landing-section__title` por `.section__title` (linha ~87).
2. No seletor agrupado do eyebrow (linha ~103), trocar `.landing-section__eyebrow` por `.section__eyebrow`. O `.hero-panel__eyebrow` continua no mesmo grupo — uma única fonte de verdade, sem duplicar declaração.
3. Substituir o seletor agrupado do corpo de texto (linha ~112):

```css
  .hero-panel__support,
  .pillar-card p,
  .step-list__item p,
  .problem-card li,
  .final-cta p {
    max-width: 62ch;
    color: var(--ink-dim);
  }
```

por:

```css
  .hero-panel__support,
  .section__body {
    max-width: 62ch;
    color: var(--ink-dim);
  }
```

O valor computado do `.hero-panel__support` não muda.

4. Remover o bloco de tipografia das seções antigas (linhas ~121–135): as regras de `.step-list__number` e do grupo `.pillar-card h3, .problem-card h3, .step-list__item h3`.

- [ ] **Step 4: Remover o CSS das seções antigas**

No `globals.css`, apagar por completo o bloco `/* --- Seções --- */` (da regra `.landing-section` até `.final-cta__actions`, linhas ~373–478). Apagar também, nos media queries:

- em `@media (max-width: 860px)`, a regra inteira `.problem-grid, .pillar-grid, .step-list { grid-template-columns: 1fr; }` — o `@media` fica vazio e também sai;
- em `@media (max-width: 700px)`, a regra `.landing-section { padding-inline: 1.25rem; }`;
- em `@media (prefers-reduced-motion: reduce)`, trocar o seletor `.landing-section, .landing-section *` por `.section, .section *`.

As regras de hero, navbar, vidro e botões ficam intactas.

- [ ] **Step 5: Criar `app/styles/sections.css` com a casca comum**

```css
@layer sections {
  /* --- Casca comum ------------------------------------------------------ */

  .section {
    position: relative;
    padding-block: var(--rhythm);
    padding-inline: var(--rail);
    background: var(--night);
    isolation: isolate;
  }

  .section__header {
    display: grid;
    gap: 0.75rem;
    max-width: 46rem;
  }

  .section__lead {
    max-width: 46ch;
    font-size: var(--step-lead);
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--ink-dim);
  }

  /* Rótulo pequeno em caixa alta. Usado por dossiê, rota e alerta. */
  .section__label {
    font-size: var(--step-label);
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }

  /* --- Revelação padrão -------------------------------------------------- */

  /*
   * Estado inicial de tudo que entra por revelação. O GSAP anima de volta
   * para 0/1. Sem GSAP — movimento reduzido, falha de rede, teste — a regra
   * de `no-js` abaixo devolve o estado final, então o conteúdo nunca some.
   */
  .reveal {
    opacity: 0;
    transform: translateY(1.25rem);
    will-change: transform, opacity;
  }

  .reveal--settled,
  [data-motion="static"] .reveal {
    opacity: 1;
    transform: none;
    will-change: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    .reveal {
      opacity: 1;
      transform: none;
    }
  }

  /* --- Foco -------------------------------------------------------------- */

  .section :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
    border-radius: 4px;
  }
}
```

- [ ] **Step 6: Verificar que o build e os testes continuam de pé**

```bash
npm run lint && npm test
```

Esperado: lint sem erros. `LandingSections.test.tsx` continua passando — ele testa conteúdo, não estilo.

- [ ] **Step 7: Verificar no navegador que a hero não mudou**

```bash
npm run dev
```

Abrir `http://localhost:3000`. A hero, o navbar e o efeito de revelação do cursor precisam estar idênticos. As seções abaixo aparecem sem formatação — esperado nesta etapa.

- [ ] **Step 8: Commit**

```bash
git add app/globals.css app/styles/sections.css
git commit -m "refactor: tokens e camada de seções, sem CSS legado abaixo da hero"
```

---

### Task 2: `scroll-motion.ts` — matemática pura de scroll

**Files:**
- Create: `app/components/motion/scroll-motion.ts`
- Test: `app/components/motion/scroll-motion.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `clamp01(value: number): number`
  - `type Stage = { index: number; local: number }`
  - `stageProgress(progress: number, stages: number): Stage`
  - `type ScatterOffset = { x: number; y: number; rotate: number }`
  - `scatterOffset(seed: number, index: number): ScatterOffset`
  - `stagger(index: number, total: number, progress: number): number`

- [ ] **Step 1: Escrever os testes que falham**

`app/components/motion/scroll-motion.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  clamp01,
  scatterOffset,
  stageProgress,
  stagger,
} from "./scroll-motion";

describe("clamp01", () => {
  it("limita o intervalo a 0 e 1", () => {
    expect(clamp01(-3)).toBe(0);
    expect(clamp01(0.42)).toBe(0.42);
    expect(clamp01(9)).toBe(1);
  });
});

describe("stageProgress", () => {
  it("divide o progresso em estágios iguais", () => {
    expect(stageProgress(0, 3)).toEqual({ index: 0, local: 0 });
    expect(stageProgress(0.5, 3)).toEqual({ index: 1, local: 0.5 });
  });

  it("mantém o último estágio completo no fim do percurso", () => {
    expect(stageProgress(1, 3)).toEqual({ index: 2, local: 1 });
  });

  it("trata progresso fora do intervalo sem estourar o índice", () => {
    expect(stageProgress(4, 3).index).toBe(2);
    expect(stageProgress(-1, 3).index).toBe(0);
  });

  it("devolve o estágio zero quando não há estágios", () => {
    expect(stageProgress(0.7, 0)).toEqual({ index: 0, local: 0 });
  });
});

describe("scatterOffset", () => {
  it("é determinístico para a mesma semente e índice", () => {
    expect(scatterOffset(7, 2)).toEqual(scatterOffset(7, 2));
  });

  it("gera posições distintas para índices distintos", () => {
    expect(scatterOffset(7, 0)).not.toEqual(scatterOffset(7, 1));
  });

  it("mantém o deslocamento dentro dos limites de composição", () => {
    for (let index = 0; index < 12; index += 1) {
      const offset = scatterOffset(7, index);
      expect(Math.abs(offset.x)).toBeLessThanOrEqual(34);
      expect(Math.abs(offset.y)).toBeLessThanOrEqual(18);
      expect(Math.abs(offset.rotate)).toBeLessThanOrEqual(7);
    }
  });
});

describe("stagger", () => {
  it("começa o primeiro item no início do percurso", () => {
    expect(stagger(0, 4, 0)).toBe(0);
  });

  it("completa o último item no fim do percurso", () => {
    expect(stagger(3, 4, 1)).toBe(1);
  });

  it("mantém o último item parado enquanto o primeiro avança", () => {
    expect(stagger(3, 4, 0.1)).toBe(0);
    expect(stagger(0, 4, 0.1)).toBeGreaterThan(0);
  });

  it("acompanha o progresso direto quando há um único item", () => {
    expect(stagger(0, 1, 0.3)).toBe(0.3);
  });
});
```

- [ ] **Step 2: Rodar os testes e confirmar a falha**

Run: `npx vitest run app/components/motion/scroll-motion.test.ts`
Expected: FAIL — `Failed to resolve import "./scroll-motion"`.

- [ ] **Step 3: Implementar o módulo**

`app/components/motion/scroll-motion.ts`:

```ts
/**
 * Matemática de scroll. Funções puras, sem DOM e sem GSAP, para que o
 * comportamento das seções possa ser verificado sem navegador.
 */

export function clamp01(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}

export type Stage = {
  index: number;
  local: number;
};

/**
 * Divide um progresso 0–1 em `stages` fatias iguais, devolvendo qual fatia
 * está ativa e o progresso dentro dela.
 */
export function stageProgress(progress: number, stages: number): Stage {
  if (stages <= 0) return { index: 0, local: 0 };

  const scaled = clamp01(progress) * stages;
  const index = Math.min(stages - 1, Math.floor(scaled));

  return { index, local: clamp01(scaled - index) };
}

export type ScatterOffset = {
  /** Deslocamento horizontal em porcentagem da largura do item. */
  x: number;
  /** Deslocamento vertical em porcentagem da altura do item. */
  y: number;
  /** Rotação em graus. */
  rotate: number;
};

const SCATTER_X = 34;
const SCATTER_Y = 18;
const SCATTER_ROTATE = 7;

/** Ruído determinístico 0–1. Mesma entrada, mesma saída, em qualquer ambiente. */
function noise(input: number): number {
  const value = Math.sin(input * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * Posição inicial dispersa de um estilhaço. Determinística de propósito: o
 * servidor, o cliente e o teste precisam chegar ao mesmo lugar, senão a
 * hidratação diverge.
 */
export function scatterOffset(seed: number, index: number): ScatterOffset {
  return {
    x: (noise(seed + index * 3.7) - 0.5) * 2 * SCATTER_X,
    y: (noise(seed + index * 9.1 + 1) - 0.5) * 2 * SCATTER_Y,
    rotate: (noise(seed + index * 5.3 + 2) - 0.5) * 2 * SCATTER_ROTATE,
  };
}

/** Fração do percurso que cada item ocupa. Janelas se sobrepõem. */
const STAGGER_WINDOW = 0.55;

/**
 * Progresso individual de um item dentro de uma revelação escalonada. O
 * primeiro item parte de 0 e o último termina em 1, com sobreposição entre
 * as janelas para o movimento não ficar picotado.
 */
export function stagger(
  index: number,
  total: number,
  progress: number,
): number {
  if (total <= 1) return clamp01(progress);

  const start = (index * (1 - STAGGER_WINDOW)) / (total - 1);
  return clamp01((clamp01(progress) - start) / STAGGER_WINDOW);
}
```

- [ ] **Step 4: Rodar os testes e confirmar que passam**

Run: `npx vitest run app/components/motion/scroll-motion.test.ts`
Expected: PASS — 12 testes.

- [ ] **Step 5: Commit**

```bash
git add app/components/motion/scroll-motion.ts app/components/motion/scroll-motion.test.ts
git commit -m "feat: funções puras de progresso de scroll"
```

---

### Task 3: `useGsap` — carga dinâmica com porta de movimento reduzido

**Files:**
- Create: `app/components/motion/useGsap.ts`
- Create: `test/reduced-motion.ts`
- Test: `app/components/motion/useGsap.test.tsx`
- Modify: `package.json`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `prefersReducedMotion(): boolean`
  - `type GsapBundle = { gsap: GsapCore; ScrollTrigger: ScrollTriggerStatic }`
  - `useGsap(): GsapBundle | null` — `null` até carregar, e para sempre sob movimento reduzido.
  - `test/reduced-motion.ts`: `stubReducedMotion(): void`

- [ ] **Step 1: Instalar o GSAP**

```bash
npm install --save-exact gsap@3.15.0
```

Confirmar que `package.json` registrou `"gsap": "3.15.0"` em `dependencies`, sem acento circunflexo.

- [ ] **Step 2: Criar o helper de teste**

`test/reduced-motion.ts`:

```ts
import { vi } from "vitest";

/**
 * Força `prefers-reduced-motion: reduce`. Os testes de seção rodam nesse
 * modo de propósito: é a prova de que o conteúdo é legível sem animação,
 * e evita que o GSAP seja carregado dentro do jsdom.
 */
export function stubReducedMotion(): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}
```

- [ ] **Step 3: Escrever os testes que falham**

`app/components/motion/useGsap.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { prefersReducedMotion, useGsap } from "./useGsap";

function Probe() {
  const bundle = useGsap();
  return <p data-testid="probe">{bundle === null ? "sem gsap" : "com gsap"}</p>;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("prefersReducedMotion", () => {
  it("acompanha a media query do sistema", () => {
    stubReducedMotion();
    expect(prefersReducedMotion()).toBe(true);
  });

  it("assume movimento reduzido quando matchMedia não existe", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(prefersReducedMotion()).toBe(true);
  });
});

describe("useGsap", () => {
  it("nunca entrega o gsap sob movimento reduzido", () => {
    stubReducedMotion();
    render(<Probe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("sem gsap");
  });
});
```

- [ ] **Step 4: Rodar os testes e confirmar a falha**

Run: `npx vitest run app/components/motion/useGsap.test.tsx`
Expected: FAIL — `Failed to resolve import "./useGsap"`.

- [ ] **Step 5: Implementar o hook**

`app/components/motion/useGsap.ts`:

```ts
"use client";

import { useEffect, useState } from "react";

type GsapModule = typeof import("gsap");
type ScrollTriggerModule = typeof import("gsap/ScrollTrigger");

export type GsapBundle = {
  gsap: GsapModule["gsap"];
  ScrollTrigger: ScrollTriggerModule["ScrollTrigger"];
};

/**
 * No servidor e em ambientes sem `matchMedia` a resposta é `true`: sem
 * certeza do contrário, a página fica parada. Movimento é o caso especial,
 * não o padrão.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  if (typeof window.matchMedia !== "function") return true;

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Carrega GSAP e ScrollTrigger sob demanda, só no cliente e só quando há
 * permissão para animar. Devolve `null` enquanto não carregou — todo
 * consumidor precisa renderizar o estado final nesse caso, nunca um estado
 * vazio, senão o conteúdo fica preso atrás de um `import()`.
 */
export function useGsap(): GsapBundle | null {
  const [bundle, setBundle] = useState<GsapBundle | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let cancelled = false;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollTriggerModule]) => {
        if (cancelled) return;

        const { gsap } = gsapModule;
        const { ScrollTrigger } = scrollTriggerModule;

        gsap.registerPlugin(ScrollTrigger);
        setBundle({ gsap, ScrollTrigger });
      },
    );

    return () => {
      cancelled = true;
    };
  }, []);

  return bundle;
}
```

O único `setState` fica dentro do callback da promessa, não no corpo do efeito — a regra `react-hooks/set-state-in-effect` do projeto permite exatamente essa forma, como já acontece em `GlassSurface.tsx`.

- [ ] **Step 6: Rodar os testes e confirmar que passam**

Run: `npx vitest run app/components/motion/useGsap.test.tsx`
Expected: PASS — 3 testes.

- [ ] **Step 7: Rodar a suíte inteira e o lint**

```bash
npm test && npm run lint
```

Expected: tudo passando.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json app/components/motion/useGsap.ts app/components/motion/useGsap.test.tsx test/reduced-motion.ts
git commit -m "feat: carga dinâmica do gsap com porta de movimento reduzido"
```

---

### Task 4: Conteúdo — estender `site-content.ts`

Todo o texto novo da página entra aqui de uma vez, para que as tasks de seção sejam só apresentação.

**Files:**
- Modify: `app/components/site-content.ts`
- Test: `app/components/site-content.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces: `TRANSITION`, `ALERT`, `PROOF`, `OBJECTIONS`, `FOOTER`; `PROBLEM.after.items` reordenado; `FINAL_CTA` estendido com `reassurance` e `secondaryLabel`.

- [ ] **Step 1: Escrever os testes que falham**

Acrescentar a `app/components/site-content.test.ts` (manter o que já existe no arquivo):

```ts
import {
  ALERT,
  FINAL_CTA,
  OBJECTIONS,
  PROBLEM,
  PROOF,
  TRANSITION,
} from "./site-content";

describe("conteúdo da narrativa abaixo da hero", () => {
  it("pareia cada dor de hoje com um ganho do produto", () => {
    expect(PROBLEM.before.items).toHaveLength(PROBLEM.after.items.length);
    expect(PROBLEM.after.items[1]).toContain("ainda dá para agir");
  });

  it("guarda a frase de transição", () => {
    expect(TRANSITION.line).toBe(
      "A internet não para quando você fecha o app.",
    );
  });

  it("descreve os três estágios da demonstração", () => {
    expect(ALERT.stages).toHaveLength(3);
  });

  it("carrega o alerta real com o score verificado", () => {
    expect(ALERT.sample.score).toBe(48);
    expect(ALERT.sample.scoreMax).toBe(100);
    expect(ALERT.sample.published).toBe("19 horas atrás");
    expect(ALERT.sample.metrics.map((metric) => metric.value)).toEqual([
      "222.6K",
      "11.7K",
      "148",
    ]);
  });

  it("aponta o print original como prova", () => {
    expect(ALERT.sample.proofHref).toBe("/trendhunter.jpeg");
  });

  it("mantém em null tudo que ainda não é verificável", () => {
    expect(PROOF.clientCount).toBeNull();
    expect(PROOF.testimonial).toBeNull();
    expect(OBJECTIONS.pricing).toBeNull();
  });

  it("registra o cliente em operação com nome e link", () => {
    expect(PROOF.client?.name).toBe("Fractus.Vamp");
    expect(PROOF.client?.href).toBe("https://fractusvamp.vercel.app");
  });

  it("reforça a confiança no fechamento", () => {
    expect(FINAL_CTA.reassurance).toContain("Sem cadastro");
  });
});
```

Se o arquivo de teste ainda não importa `describe`/`expect`/`it`, usar o mesmo cabeçalho de importação já presente nele.

- [ ] **Step 2: Rodar os testes e confirmar a falha**

Run: `npx vitest run app/components/site-content.test.ts`
Expected: FAIL — `TRANSITION` não exportado.

- [ ] **Step 3: Reordenar `PROBLEM.after.items`**

Substituir o array `after.items` em `app/components/site-content.ts` por esta ordem, que pareia 1:1 com `before.items`. O texto de cada item não muda — só a posição:

```ts
    items: [
      "O alerta chega pronto, sem você procurar.",
      "Chega na hora em que ainda dá para agir.",
      "Roda 24/7, mesmo quando você não está olhando.",
      "Vem explicado: o que aconteceu e por que importa.",
    ],
```

- [ ] **Step 4: Acrescentar os blocos novos**

No fim de `app/components/site-content.ts`, antes de `FINAL_CTA`:

```ts
export const TRANSITION = {
  line: "A internet não para quando você fecha o app.",
  support: "Alguma coisa precisa continuar olhando.",
} as const;

export const ALERT = {
  eyebrow: "A entrega",
  title: "É assim que o achado chega até você.",
  stages: [
    {
      label: "Você define",
      title: "O critério é seu",
      body: "Humor, memes, POV — o nicho que a criadora acompanha. Podia ser um concorrente, um produto ou um tema.",
    },
    {
      label: "A IA varre",
      title: "Sem pausa, em várias fontes",
      body: "TikTok, Instagram, YouTube, catálogos e sites especializados, filtrados pelo que você pediu.",
    },
    {
      label: "Você recebe",
      title: "O alerta chega explicado",
      body: "No canal do Telegram, com o link direto e o contexto junto.",
    },
  ],
  sources: [
    "TikTok",
    "Instagram",
    "YouTube",
    "Catálogos e lojas",
    "Sites e canais",
  ],
  /*
   * Alerta real entregue no canal de um cliente, transcrito do print em
   * public/trendhunter.jpeg. Nenhum valor aqui é ilustrativo — se algum dado
   * precisar mudar, o print precisa mudar junto.
   */
  sample: {
    headline: "Novo vídeo em ascensão!",
    platformLabel: "Plataforma",
    platform: "YouTube",
    scoreLabel: "Score",
    score: 48,
    scoreMax: 100,
    publishedLabel: "Publicado",
    published: "19 horas atrás",
    metrics: [
      { label: "Visualizações", value: "222.6K" },
      { label: "Curtidas", value: "11.7K" },
      { label: "Comentários", value: "148" },
    ],
    topicLabel: "Tema",
    topic: "POV: Mundo Invertido",
    tags: [
      "#foryou",
      "#memes",
      "#humor",
      "#fyp",
      "#robloxanimation",
      "#shorts",
    ],
    time: "13:04",
    caption: "Alerta real enviado no canal de um cliente.",
    proofHref: "/trendhunter.jpeg",
    proofLabel: "Ver o print original",
  },
} as const;

export const PROOF = {
  eyebrow: "Dossiê",
  title: "O que dá para conferir antes de falar com a gente.",
  entries: [
    {
      label: "Fontes monitoradas",
      value:
        "TikTok, Instagram, YouTube, catálogos e lojas, sites e canais especializados.",
    },
    {
      label: "O que cada alerta carrega",
      value:
        "Plataforma, score de 0 a 100, tempo desde a publicação, audiência, tema, hashtags e link direto.",
    },
    { label: "Entrega", value: "Canal do Telegram configurável." },
    { label: "Frequência", value: "24 horas por dia, 7 dias por semana." },
  ],
  // Uso do nome autorizado pela criadora. Se a autorização cair, este campo
  // volta a null e a linha inteira deixa de renderizar.
  client: {
    label: "Em operação com",
    name: "Fractus.Vamp",
    href: "https://fractusvamp.vercel.app",
  } as { label: string; name: string; href: string } | null,
  // TODO: preencher quando houver número auditável de clientes ativos.
  clientCount: null as string | null,
  // TODO: preencher com depoimento textual autorizado (nome + citação).
  testimonial: null as { name: string; quote: string } | null,
} as const;

export const OBJECTIONS = {
  eyebrow: "Antes de você perguntar",
  title: "O que você provavelmente está pensando agora.",
  items: [
    {
      question: "Vou ter que aprender mais uma ferramenta?",
      answer:
        "Não existe painel para aprender. O alerta chega no Telegram, no mesmo lugar onde você já conversa todo dia.",
    },
    {
      question: "Serve para o meu nicho?",
      answer:
        "O critério é seu. Nicho, concorrente, produto ou tema — a varredura segue o que você definir, não uma lista pronta.",
    },
    {
      question: "E o que eu faço quando o alerta chega?",
      answer:
        "Ele já vem com o contexto: o que aconteceu, as métricas daquele momento e o link direto para a fonte. A decisão leva segundos.",
    },
    {
      question: "Só serve para vídeo viral?",
      answer:
        "Não. A mesma varredura acompanha queda de preço, volta de estoque, cupom novo e informação sob medida.",
    },
  ],
  // TODO: preencher quando houver preço definido. Enquanto for null, a
  // objeção de custo não é renderizada.
  pricing: null as { question: string; answer: string } | null,
} as const;

export const FOOTER = {
  tagline: "Monitoramento com IA, 24 horas por dia.",
  navLabel: "Rodapé",
} as const;
```

- [ ] **Step 5: Estender `FINAL_CTA`**

Acrescentar duas chaves ao objeto `FINAL_CTA` existente, sem mexer nas atuais:

```ts
  reassurance: "Conversa direta no WhatsApp. Sem cadastro, sem instalação.",
  secondaryLabel: "Ver o Trend Hunter",
```

- [ ] **Step 6: Rodar os testes e confirmar que passam**

Run: `npx vitest run app/components/site-content.test.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add app/components/site-content.ts app/components/site-content.test.ts
git commit -m "feat: conteúdo da narrativa, alerta real e campos de prova"
```

---

### Task 5: Seção 0 — `SignalWatch`, a transição

Primeira seção nova. Também converte `LandingSections.tsx` em composição e reescreve seu teste para cobrir ordem, deixando o conteúdo para os testes de cada seção.

**Files:**
- Create: `app/components/sections/SignalWatch.tsx`
- Test: `app/components/sections/SignalWatch.test.tsx`
- Modify: `app/components/LandingSections.tsx`
- Modify: `app/components/LandingSections.test.tsx`
- Modify: `app/styles/sections.css`

**Interfaces:**
- Consumes: `TRANSITION` de `site-content`; `.section` e `.reveal` da Task 1.
- Produces: `SignalWatch` (default export, componente de servidor, sem props). `data-testid="section-vigilia"`.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/SignalWatch.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import SignalWatch from "./SignalWatch";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("SignalWatch", () => {
  it("apresenta a frase de posicionamento sem depender de animação", () => {
    render(<SignalWatch />);

    expect(
      screen.getByText("A internet não para quando você fecha o app."),
    ).toBeVisible();
    expect(screen.getByText("Alguma coisa precisa continuar olhando.")).toBeVisible();
  });

  it("não oferece nenhum call to action", () => {
    render(<SignalWatch />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("esconde o fio decorativo dos leitores de tela", () => {
    const { container } = render(<SignalWatch />);

    expect(container.querySelector(".signal-watch__thread")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/SignalWatch.test.tsx`
Expected: FAIL — `Failed to resolve import "./SignalWatch"`.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/SignalWatch.tsx`:

```tsx
import { TRANSITION } from "../site-content";

/**
 * Passagem entre a hero e o corpo da página. O fundo desce do preto da hero
 * para o `--night`, e um fio vertical carrega um ponto de luz — a onda do
 * ponteiro da hero virando sinal em viagem.
 */
export default function SignalWatch(): React.JSX.Element {
  return (
    <section
      className="section signal-watch"
      data-testid="section-vigilia"
      aria-label="A vigília"
    >
      <div className="signal-watch__thread" aria-hidden="true">
        <span className="signal-watch__spark" />
      </div>
      <p className="signal-watch__line">{TRANSITION.line}</p>
      <p className="signal-watch__support">{TRANSITION.support}</p>
    </section>
  );
}
```

- [ ] **Step 4: Escrever o CSS**

Acrescentar dentro de `@layer sections` em `app/styles/sections.css`:

```css
  /* --- 0 · A vigília ----------------------------------------------------- */

  .signal-watch {
    display: grid;
    align-content: center;
    gap: 1rem;
    min-height: 60svh;
    /* Continua o preto da hero e desce até o tom da página. */
    background: linear-gradient(180deg, #070311 0%, var(--night) 70%);
  }

  .signal-watch__thread {
    position: absolute;
    inset-block: 12% 0;
    /* Alinhado à goteira, não ao texto: o fio vem de fora da composição. */
    inset-inline-start: calc(var(--rail) / 2);
    width: 1px;
    background: linear-gradient(
      180deg,
      transparent,
      var(--hairline-strong) 30%,
      transparent
    );
    pointer-events: none;
  }

  .signal-watch__spark {
    position: absolute;
    inset-inline-start: -2px;
    top: 0;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 12px 2px rgb(137 89 255 / 55%);
    /* O GSAP move isto no scroll. Sem GSAP, fica parado no topo do fio. */
    will-change: transform;
  }

  .signal-watch__line {
    max-width: 18ch;
    font-size: var(--step-title);
    font-weight: 650;
    line-height: 1.1;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  .signal-watch__support {
    font-size: var(--step-lead);
    font-weight: 500;
    color: var(--ink-faint);
  }

  @media (max-width: 700px) {
    .signal-watch {
      min-height: 50svh;
    }

    .signal-watch__thread {
      inset-inline-start: 1rem;
    }
  }
```

- [ ] **Step 5: Compor em `LandingSections.tsx`**

Substituir o conteúdo de `app/components/LandingSections.tsx` inteiro por:

```tsx
import GlassSurface from "./GlassSurface";
import SignalWatch from "./sections/SignalWatch";
import { CONTACT, FINAL_CTA, HOW, PILLARS, PROBLEM } from "./site-content";

export default function LandingSections(): React.JSX.Element {
  return (
    <>
      <SignalWatch />

      {/* Seções legadas. Cada task seguinte substitui uma delas. */}
      <section
        id="problema"
        className="landing-section"
        data-testid="landing-section-problema"
      >
        <header className="landing-section__header">
          <p className="section__eyebrow">{PROBLEM.eyebrow}</p>
          <h2 className="section__title">{PROBLEM.title}</h2>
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
          <p className="section__eyebrow">{PILLARS.eyebrow}</p>
          <h2 className="section__title">{PILLARS.title}</h2>
        </header>
        <div className="pillar-grid">
          {PILLARS.items.map((pillar) => (
            <GlassSurface key={pillar.title} as="article" className="pillar-card">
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
          <p className="section__eyebrow">{HOW.eyebrow}</p>
          <h2 className="section__title">{HOW.title}</h2>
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
          <h2 className="section__title">{FINAL_CTA.title}</h2>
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

As seções legadas ficam sem CSS a partir da Task 1 — é temporário e some conforme cada uma é substituída.

- [ ] **Step 6: Reescrever `LandingSections.test.tsx` como teste de composição**

Substituir o arquivo inteiro por:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../test/reduced-motion";
import LandingSections from "./LandingSections";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

/**
 * Ordem narrativa da página. Cada task de seção acrescenta seu testid aqui;
 * o conteúdo de cada uma é coberto pelo teste do próprio componente.
 */
const NARRATIVE_ORDER = [
  "section-vigilia",
  "landing-section-problema",
  "landing-section-recursos",
  "landing-section-como",
  "landing-section-contato",
];

describe("LandingSections", () => {
  it("apresenta as seções na ordem da narrativa", () => {
    const { container } = render(<LandingSections />);

    const rendered = Array.from(
      container.querySelectorAll<HTMLElement>("[data-testid]"),
    )
      .map((node) => node.dataset.testid)
      .filter((id): id is string => NARRATIVE_ORDER.includes(id ?? ""));

    expect(rendered).toEqual(NARRATIVE_ORDER);
  });

  it("mantém as âncoras usadas pelo navbar", () => {
    render(<LandingSections />);

    expect(screen.getByTestId("landing-section-problema")).toHaveAttribute(
      "id",
      "problema",
    );
    expect(screen.getByTestId("landing-section-recursos")).toHaveAttribute(
      "id",
      "recursos",
    );
    expect(screen.getByTestId("landing-section-como")).toHaveAttribute(
      "id",
      "como",
    );
  });
});
```

- [ ] **Step 7: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS. Se `page.test.tsx` referenciar textos das seções legadas, ele continua verde — nada foi removido ainda.

- [ ] **Step 8: Verificar no navegador**

`npm run dev`, abrir `http://localhost:3000`, rolar até logo abaixo da hero. Conferir em 1440px, 768px e 390px:

- o preto da hero desce sem emenda visível para o fundo da seção;
- a frase respira e não encosta na borda em 390px;
- o fio vertical existe e não gera rolagem horizontal.

- [ ] **Step 9: Commit**

```bash
git add app/components/sections/SignalWatch.tsx app/components/sections/SignalWatch.test.tsx app/components/LandingSections.tsx app/components/LandingSections.test.tsx app/styles/sections.css
git commit -m "feat: seção de transição entre a hero e a narrativa"
```

---

### Task 6: Seção 1 — `NoiseField`, o ruído que converge

Substitui a seção legada `#problema`. Os quatro estilhaços nascem dispersos e convergem para uma coluna alinhada conforme o scroll, cada um revelando sua contraparte.

**Files:**
- Create: `app/components/sections/NoiseField.tsx`
- Test: `app/components/sections/NoiseField.test.tsx`
- Modify: `app/components/LandingSections.tsx`, `app/components/LandingSections.test.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `PROBLEM` de `site-content`; `scatterOffset`, `stagger` de `motion/scroll-motion`; `useGsap` de `motion/useGsap`.
- Produces: `NoiseField` (default export, componente de cliente, sem props). `id="problema"`, `data-testid="landing-section-problema"`.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/NoiseField.test.tsx`:

```tsx
import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { PROBLEM } from "../site-content";
import NoiseField from "./NoiseField";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("NoiseField", () => {
  it("mantém a âncora usada pelo navbar", () => {
    render(<NoiseField />);

    expect(screen.getByTestId("landing-section-problema")).toHaveAttribute(
      "id",
      "problema",
    );
  });

  it("mostra cada dor pareada com o ganho correspondente", () => {
    render(<NoiseField />);

    const pairs = screen.getAllByRole("listitem");
    expect(pairs).toHaveLength(PROBLEM.before.items.length);

    pairs.forEach((pair, index) => {
      expect(within(pair).getByText(PROBLEM.before.items[index])).toBeVisible();
      expect(within(pair).getByText(PROBLEM.after.items[index])).toBeVisible();
    });
  });

  it("rotula os dois estados por texto, não só por cor", () => {
    render(<NoiseField />);

    expect(screen.getAllByText(PROBLEM.before.title)).not.toHaveLength(0);
    expect(screen.getAllByText(PROBLEM.after.title)).not.toHaveLength(0);
  });

  it("entrega o estado final quando não há animação disponível", () => {
    const { container } = render(<NoiseField />);

    expect(container.querySelector(".noise-field")).toHaveAttribute(
      "data-motion",
      "static",
    );
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/NoiseField.test.tsx`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/NoiseField.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import { scatterOffset } from "../motion/scroll-motion";
import { useGsap } from "../motion/useGsap";
import { PROBLEM } from "../site-content";

const SCATTER_SEED = 17;

/**
 * O problema como experiência: quatro estilhaços de ruído que o scroll
 * organiza em coluna. Cada estilhaço carrega a dor de hoje e o ganho
 * correspondente — o pareamento é 1:1 e vive em site-content.
 */
export default function NoiseField(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;

    // Precisa vir ANTES do contexto: é este atributo que aplica a dispersão
    // no CSS. Se o GSAP ler os elementos antes, grava zero como início e a
    // convergência não sai do lugar.
    root.dataset.motion = "animated";

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      // Abaixo de 860px a dispersão vira revelação escalonada simples: em
      // tela estreita o movimento lateral só empurraria o texto para fora.
      media.add("(min-width: 860px)", () => {
        gsap.to(".noise-field__shard", {
          x: 0,
          y: 0,
          rotate: 0,
          opacity: 1,
          ease: "none",
          stagger: 0.12,
          scrollTrigger: {
            trigger: root,
            start: "top 75%",
            end: "bottom 65%",
            scrub: 0.6,
          },
        });
      });

      media.add("(max-width: 859px)", () => {
        gsap.to(".noise-field__shard", {
          x: 0,
          y: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.5,
          ease: "power2.out",
          stagger: 0.08,
          scrollTrigger: { trigger: root, start: "top 80%" },
        });
      });
    }, root);

    return () => {
      context.revert();
      ScrollTrigger.refresh();
      root.dataset.motion = "static";
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="problema"
      className="section noise-field"
      data-testid="landing-section-problema"
      data-motion="static"
      aria-labelledby="problema-titulo"
    >
      <header className="noise-field__header">
        <p className="section__eyebrow">{PROBLEM.eyebrow}</p>
        <h2 id="problema-titulo" className="section__title">
          {PROBLEM.title}
        </h2>
      </header>

      <ul className="noise-field__list">
        {PROBLEM.before.items.map((pain, index) => {
          const offset = scatterOffset(SCATTER_SEED, index);

          return (
            <li
              key={pain}
              className="noise-field__shard"
              style={
                {
                  "--shard-x": `${offset.x}%`,
                  "--shard-y": `${offset.y}%`,
                  "--shard-rotate": `${offset.rotate}deg`,
                } as React.CSSProperties
              }
            >
              <p className="noise-field__pain">
                <span className="noise-field__tag noise-field__tag--before">
                  {PROBLEM.before.title}
                </span>
                {pain}
              </p>
              <p className="noise-field__gain">
                <span className="noise-field__tag noise-field__tag--after">
                  {PROBLEM.after.title}
                </span>
                {PROBLEM.after.items[index]}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
```

O `data-motion` começa em `static` e só vira `animated` depois que o GSAP existe — então o CSS entrega o estado final por padrão e a dispersão só aparece quando há quem a desfaça.

- [ ] **Step 4: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- 1 · O ruído ------------------------------------------------------- */

  .noise-field {
    display: grid;
    grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
    gap: clamp(2rem, 6vw, 5rem);
    align-items: start;
  }

  .noise-field__header {
    position: sticky;
    top: 7rem;
    display: grid;
    gap: 0.75rem;
  }

  .noise-field__list {
    display: grid;
    gap: clamp(1.5rem, 4vw, 3rem);
  }

  .noise-field__shard {
    display: grid;
    gap: 0.5rem;
    padding-inline-start: 1.5rem;
    border-inline-start: 1px solid var(--hairline);
  }

  /*
   * Estado disperso. Só existe quando há GSAP para desfazê-lo — sem isso o
   * seletor não casa e os estilhaços nascem alinhados.
   */
  .noise-field[data-motion="animated"] .noise-field__shard {
    opacity: 0.28;
    transform: translate(var(--shard-x), var(--shard-y))
      rotate(var(--shard-rotate));
    will-change: transform, opacity;
  }

  .noise-field__pain {
    color: var(--ink-faint);
    text-decoration: line-through;
    text-decoration-color: rgb(255 138 138 / 45%);
    text-decoration-thickness: 1px;
  }

  .noise-field__gain {
    color: var(--ink);
  }

  .noise-field__tag {
    display: block;
    margin-bottom: 0.25rem;
    font-size: var(--step-label);
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .noise-field__tag--before {
    color: rgb(255 138 138 / 90%);
  }

  .noise-field__tag--after {
    color: rgb(126 231 178 / 92%);
  }

  @media (max-width: 859px) {
    .noise-field {
      grid-template-columns: minmax(0, 1fr);
    }

    .noise-field__header {
      position: static;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .noise-field[data-motion="animated"] .noise-field__shard {
      opacity: 1;
      transform: none;
    }
  }
```

O tachado do texto de dor é reforço visual; o rótulo textual "Hoje" / "Com o Trend Hunter" é o que carrega a informação, então nada depende só de cor.

- [ ] **Step 5: Trocar a seção legada na composição**

Em `app/components/LandingSections.tsx`: importar `NoiseField from "./sections/NoiseField"`, remover o `<section id="problema">` inteiro e pôr `<NoiseField />` no lugar. Remover `PROBLEM` da lista de importações de `site-content` se não houver mais uso.

- [ ] **Step 6: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS. `LandingSections.test.tsx` continua verde — o `data-testid` e o `id` foram preservados. Se `page.test.tsx` afirmar textos como "Hoje" em posição específica, ajustar apenas essa asserção.

- [ ] **Step 7: Verificar no navegador**

Em 1440px: o cabeçalho gruda enquanto os estilhaços convergem; a convergência termina antes da seção sair da tela. Em 768px e 390px: sem dispersão, sem rolagem horizontal, texto legível. Ativar "reduzir movimento" no sistema operacional e recarregar: os quatro pares aparecem alinhados e opacos de imediato.

- [ ] **Step 8: Commit**

```bash
git add app/components/sections/NoiseField.tsx app/components/sections/NoiseField.test.tsx app/components/LandingSections.tsx app/styles/sections.css
git commit -m "feat: seção do problema com ruído que converge no scroll"
```

---

### Task 7: `AlertCard` — a peça do alerta real

Componente isolado porque é a peça mais importante da página e precisa de teste próprio. É componente de servidor: não anima nada sozinho.

**Files:**
- Create: `app/components/sections/AlertCard.tsx`
- Test: `app/components/sections/AlertCard.test.tsx`
- Modify: `app/styles/sections.css`

**Interfaces:**
- Consumes: `ALERT` de `site-content`.
- Produces: `AlertCard` (default export, sem props). Cada linha do alerta é um elemento com a classe `alert-card__row`, para a Task 8 animar em sequência.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/AlertCard.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AlertCard from "./AlertCard";

describe("AlertCard", () => {
  it("transcreve o alerta real recebido no Telegram", () => {
    render(<AlertCard />);

    expect(screen.getByText("Novo vídeo em ascensão!")).toBeVisible();
    expect(screen.getByText("YouTube")).toBeVisible();
    expect(screen.getByText("48")).toBeVisible();
    expect(screen.getByText("19 horas atrás")).toBeVisible();
    expect(screen.getByText("222.6K")).toBeVisible();
    expect(screen.getByText("POV: Mundo Invertido")).toBeVisible();
  });

  it("descreve o score para leitores de tela", () => {
    render(<AlertCard />);

    const meter = screen.getByRole("meter", { name: /score/i });
    expect(meter).toHaveAttribute("aria-valuenow", "48");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
  });

  it("liga a legenda ao print original em nova aba", () => {
    render(<AlertCard />);

    const proof = screen.getByRole("link", { name: "Ver o print original" });
    expect(proof).toHaveAttribute("href", "/trendhunter.jpeg");
    expect(proof).toHaveAttribute("target", "_blank");
    expect(proof).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("rotula cada métrica por texto, sem depender de ícone", () => {
    render(<AlertCard />);

    expect(screen.getByText("Visualizações")).toBeVisible();
    expect(screen.getByText("Curtidas")).toBeVisible();
    expect(screen.getByText("Comentários")).toBeVisible();
  });

  it("expõe cada linha do alerta para a animação em sequência", () => {
    const { container } = render(<AlertCard />);

    expect(
      container.querySelectorAll(".alert-card__row").length,
    ).toBeGreaterThanOrEqual(5);
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/AlertCard.test.tsx`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/AlertCard.tsx`:

```tsx
import { ALERT } from "../site-content";

const SCORE_RADIUS = 26;
const SCORE_CIRCUMFERENCE = 2 * Math.PI * SCORE_RADIUS;

/**
 * Transcrição fiel de um alerta real entregue no canal de um cliente. O
 * material é deliberadamente diferente do vidro da hero: fundo opaco, raio
 * menor e uma borda esquerda luminosa, ecoando o card de origem no Telegram.
 */
export default function AlertCard(): React.JSX.Element {
  const { sample } = ALERT;
  const filled = (sample.score / sample.scoreMax) * SCORE_CIRCUMFERENCE;

  return (
    <figure className="alert-card">
      <div className="alert-card__row alert-card__head">
        <p className="alert-card__headline">{sample.headline}</p>
        <span className="alert-card__time">{sample.time}</span>
      </div>

      <div className="alert-card__row alert-card__score">
        <svg
          className="alert-card__gauge"
          viewBox="0 0 64 64"
          role="meter"
          aria-label={`${sample.scoreLabel} do alerta`}
          aria-valuenow={sample.score}
          aria-valuemin={0}
          aria-valuemax={sample.scoreMax}
        >
          <circle
            className="alert-card__gauge-track"
            cx="32"
            cy="32"
            r={SCORE_RADIUS}
          />
          <circle
            className="alert-card__gauge-fill"
            cx="32"
            cy="32"
            r={SCORE_RADIUS}
            strokeDasharray={`${filled} ${SCORE_CIRCUMFERENCE}`}
          />
        </svg>
        <p className="alert-card__score-value">
          <span aria-hidden="true">{sample.score}</span>
          <span className="alert-card__score-max" aria-hidden="true">
            /{sample.scoreMax}
          </span>
          <span className="section__label">{sample.scoreLabel}</span>
        </p>
      </div>

      <dl className="alert-card__row alert-card__facts">
        <div>
          <dt className="section__label">{sample.platformLabel}</dt>
          <dd>{sample.platform}</dd>
        </div>
        <div>
          <dt className="section__label">{sample.publishedLabel}</dt>
          <dd>{sample.published}</dd>
        </div>
      </dl>

      <dl className="alert-card__row alert-card__metrics">
        {sample.metrics.map((metric) => (
          <div key={metric.label}>
            <dt className="section__label">{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>

      <div className="alert-card__row alert-card__topic">
        <p className="section__label">{sample.topicLabel}</p>
        <p className="alert-card__topic-value">{sample.topic}</p>
        <ul className="alert-card__tags">
          {sample.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>

      <figcaption className="alert-card__caption">
        {sample.caption}{" "}
        <a href={sample.proofHref} target="_blank" rel="noreferrer noopener">
          {sample.proofLabel}
        </a>
      </figcaption>
    </figure>
  );
}
```

- [ ] **Step 4: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- Peça do alerta ---------------------------------------------------- */

  .alert-card {
    position: relative;
    display: grid;
    gap: 1.25rem;
    max-width: 30rem;
    margin: 0;
    padding: clamp(1.25rem, 3vw, 1.75rem);
    /* Raio menor que o vidro (28/36px): outro material, outra regra. */
    border: 1px solid var(--hairline);
    border-radius: 16px;
    background: var(--surface-2);
    box-shadow: 0 1.5rem 4rem rgb(3 0 16 / 55%);
  }

  /* A barra luminosa ecoa o card de preview do Telegram. */
  .alert-card::before {
    position: absolute;
    inset-block: 1rem;
    inset-inline-start: 0;
    width: 2px;
    border-radius: 2px;
    background: linear-gradient(
      180deg,
      var(--signal-hot),
      var(--accent) 60%,
      transparent
    );
    content: "";
  }

  .alert-card__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
  }

  .alert-card__headline {
    font-size: 1.15rem;
    font-weight: 650;
    letter-spacing: -0.015em;
  }

  .alert-card__time {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    color: var(--ink-faint);
  }

  .alert-card__score {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .alert-card__gauge {
    width: 4rem;
    height: 4rem;
    /* Começa o arco às 12h. */
    transform: rotate(-90deg);
  }

  .alert-card__gauge-track,
  .alert-card__gauge-fill {
    fill: none;
    stroke-width: 4;
  }

  .alert-card__gauge-track {
    stroke: var(--hairline-strong);
  }

  .alert-card__gauge-fill {
    stroke: var(--accent);
    stroke-linecap: round;
  }

  .alert-card__score-value {
    display: grid;
    align-items: baseline;
    grid-template-columns: auto auto;
    gap: 0 0.15rem;
    font-size: 2.25rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .alert-card__score-max {
    font-size: 1rem;
    font-weight: 500;
    color: var(--ink-faint);
  }

  .alert-card__score-value .section__label {
    grid-column: 1 / -1;
    margin-top: 0.35rem;
  }

  .alert-card__facts,
  .alert-card__metrics {
    display: grid;
    gap: 1rem;
    margin: 0;
    padding-top: 1.25rem;
    border-top: 1px solid var(--hairline);
  }

  .alert-card__facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .alert-card__metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .alert-card__facts dd,
  .alert-card__metrics dd {
    margin: 0;
    margin-top: 0.3rem;
    font-size: 1.05rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .alert-card__topic {
    display: grid;
    gap: 0.4rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--hairline);
  }

  .alert-card__topic-value {
    font-size: 1.05rem;
    font-weight: 600;
  }

  .alert-card__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    font-size: 0.85rem;
    color: rgb(179 156 255 / 88%);
  }

  .alert-card__caption {
    font-size: 0.85rem;
    color: var(--ink-faint);
  }

  .alert-card__caption a {
    color: var(--ink-dim);
    text-underline-offset: 3px;
  }

  .alert-card__caption a:hover {
    color: var(--ink);
  }

  @media (max-width: 480px) {
    .alert-card__metrics {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
```

- [ ] **Step 5: Rodar os testes e o lint**

```bash
npx vitest run app/components/sections/AlertCard.test.tsx && npm run lint
```

Expected: PASS — 5 testes.

- [ ] **Step 6: Commit**

```bash
git add app/components/sections/AlertCard.tsx app/components/sections/AlertCard.test.tsx app/styles/sections.css
git commit -m "feat: card do alerta real com medidor de score"
```

---

### Task 8: Seção 2 — `AlertShowcase`, a demonstração pinada

Peça central da página. Única seção com pin, e só em `≥1024px`.

**Files:**
- Create: `app/components/sections/AlertShowcase.tsx`
- Test: `app/components/sections/AlertShowcase.test.tsx`
- Modify: `app/components/LandingSections.tsx`, `app/components/LandingSections.test.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `ALERT` de `site-content`; `AlertCard` da Task 7; `useGsap`.
- Produces: `AlertShowcase` (default export, componente de cliente, sem props). `id="alerta"`, `data-testid="section-alerta"`.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/AlertShowcase.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { ALERT } from "../site-content";
import AlertShowcase from "./AlertShowcase";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("AlertShowcase", () => {
  it("apresenta os três estágios da entrega em ordem", () => {
    render(<AlertShowcase />);

    const stages = screen.getAllByRole("listitem", { name: /estágio/i });
    expect(stages).toHaveLength(3);
    expect(stages[0]).toHaveTextContent(ALERT.stages[0].title);
    expect(stages[2]).toHaveTextContent(ALERT.stages[2].title);
  });

  it("lista as fontes monitoradas", () => {
    render(<AlertShowcase />);

    ALERT.sources.forEach((source) => {
      expect(screen.getByText(source)).toBeVisible();
    });
  });

  it("mostra o alerta completo sem depender de scroll", () => {
    render(<AlertShowcase />);

    expect(screen.getByText(ALERT.sample.headline)).toBeVisible();
    expect(screen.getByText(ALERT.sample.topic)).toBeVisible();
  });

  it("não pina nada quando não há animação disponível", () => {
    const { container } = render(<AlertShowcase />);

    expect(container.querySelector(".alert-showcase")).toHaveAttribute(
      "data-motion",
      "static",
    );
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/AlertShowcase.test.tsx`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/AlertShowcase.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { ALERT } from "../site-content";
import AlertCard from "./AlertCard";

/** Abaixo desta largura não há pin: a tela não tem altura sobrando. */
const PIN_BREAKPOINT = "(min-width: 1024px)";

/**
 * Demonstração principal. Três estágios — critério, varredura, alerta —
 * atravessados por um pin único. É o único pin da página: mais de um vira
 * sequestro de rolagem.
 */
export default function AlertShowcase(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;

    // Antes do contexto: é este atributo que recua os estágios 2 e 3 no CSS.
    // Se o GSAP ler antes, grava opacidade 1 como início e nada acende.
    root.dataset.motion = "animated";

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add(PIN_BREAKPOINT, () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
          },
        });

        // Estágio a estágio: o ativo sobe e acende, os outros recuam.
        ALERT.stages.forEach((_, index) => {
          timeline.to(
            `.alert-showcase__stage[data-index="${index}"]`,
            { opacity: 1, x: 0, duration: 1 },
            index,
          );
          if (index > 0) {
            timeline.to(
              `.alert-showcase__stage[data-index="${index - 1}"]`,
              { opacity: 0.3, duration: 1 },
              index,
            );
          }
        });

        // O alerta se monta linha por linha no último estágio.
        timeline.from(
          ".alert-card__row",
          { opacity: 0, y: 18, duration: 0.6, stagger: 0.15 },
          ALERT.stages.length - 1,
        );
      });

      // Sem pin: os estágios só revelam ao entrar na viewport.
      media.add("(max-width: 1023px)", () => {
        gsap.from(".alert-showcase__stage", {
          opacity: 0,
          y: 24,
          duration: 0.5,
          stagger: 0.12,
          scrollTrigger: { trigger: root, start: "top 75%" },
        });
      });
    }, root);

    return () => {
      context.revert();
      ScrollTrigger.refresh();
      root.dataset.motion = "static";
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="alerta"
      className="section alert-showcase"
      data-testid="section-alerta"
      data-motion="static"
      aria-labelledby="alerta-titulo"
    >
      <div className="alert-showcase__inner">
        <div className="alert-showcase__narrative">
          <header className="section__header">
            <p className="section__eyebrow">{ALERT.eyebrow}</p>
            <h2 id="alerta-titulo" className="section__title">
              {ALERT.title}
            </h2>
          </header>

          <ol className="alert-showcase__stages">
            {ALERT.stages.map((stage, index) => (
              <li
                key={stage.title}
                className="alert-showcase__stage"
                data-index={index}
                aria-label={`Estágio ${index + 1}: ${stage.title}`}
              >
                <p className="section__label">{stage.label}</p>
                <h3 className="alert-showcase__stage-title">{stage.title}</h3>
                <p className="section__body">{stage.body}</p>
              </li>
            ))}
          </ol>

          <ul className="alert-showcase__sources">
            {ALERT.sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        </div>

        <div className="alert-showcase__stage-right">
          <AlertCard />
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- 2 · O alerta ------------------------------------------------------ */

  .alert-showcase {
    /* O pin precisa de uma seção da altura da viewport para segurar. */
    min-height: 100svh;
    display: grid;
    align-content: center;
    background:
      radial-gradient(
        60% 50% at 78% 45%,
        rgb(137 89 255 / 14%),
        transparent 70%
      ),
      var(--night);
  }

  .alert-showcase__inner {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 30rem);
    gap: clamp(2rem, 6vw, 5rem);
    align-items: center;
  }

  .alert-showcase__narrative {
    display: grid;
    gap: clamp(1.5rem, 3vw, 2.5rem);
  }

  .alert-showcase__stages {
    display: grid;
    gap: 1.5rem;
  }

  .alert-showcase__stage {
    display: grid;
    gap: 0.35rem;
    padding-inline-start: 1.25rem;
    border-inline-start: 1px solid var(--hairline);
  }

  .alert-showcase__stage-title {
    font-size: 1.15rem;
    font-weight: 620;
    letter-spacing: -0.015em;
  }

  /* Estado inicial dos estágios 2 e 3 sob animação. */
  .alert-showcase[data-motion="animated"]
    .alert-showcase__stage:not([data-index="0"]) {
    opacity: 0.3;
  }

  .alert-showcase__sources {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: var(--ink-faint);
  }

  .alert-showcase__sources li {
    padding: 0.3rem 0.7rem;
    border: 1px solid var(--hairline);
    border-radius: 999px;
  }

  .alert-showcase__stage-right {
    display: grid;
    justify-items: center;
  }

  @media (max-width: 1023px) {
    .alert-showcase {
      min-height: 0;
    }

    .alert-showcase__inner {
      grid-template-columns: minmax(0, 1fr);
    }

    .alert-showcase[data-motion="animated"]
      .alert-showcase__stage:not([data-index="0"]) {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .alert-showcase[data-motion="animated"] .alert-showcase__stage {
      opacity: 1;
    }
  }
```

- [ ] **Step 5: Compor e registrar na ordem narrativa**

Em `LandingSections.tsx`, inserir `<AlertShowcase />` logo depois de `<NoiseField />`. Em `LandingSections.test.tsx`, acrescentar `"section-alerta"` ao array `NARRATIVE_ORDER`, na posição 3 (depois de `landing-section-problema`).

- [ ] **Step 6: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS.

- [ ] **Step 7: Verificar no navegador**

Em 1440px: a seção prende, os três estágios avançam com a rolagem, o alerta se monta linha por linha e a seção solta sem salto. Rolar de volta para cima e confirmar que a sequência desfaz limpa. Em 1023px e abaixo: sem pin, três blocos empilhados. Em 390px: o card do alerta cabe sem rolagem horizontal e as três métricas quebram em duas colunas. Com movimento reduzido: tudo estático e completo.

- [ ] **Step 8: Commit**

```bash
git add app/components/sections/AlertShowcase.tsx app/components/sections/AlertShowcase.test.tsx app/components/LandingSections.tsx app/components/LandingSections.test.tsx app/styles/sections.css
git commit -m "feat: demonstração pinada com o alerta real se montando"
```

---

### Task 9: Seção 3 — `PillarOrbit`, quatro olhos abertos

Substitui a seção legada `#recursos`. Composição orbital assimétrica com **todo o conteúdo visível o tempo todo** — a interação só realça, nunca esconde.

**Files:**
- Create: `app/components/sections/PillarOrbit.tsx`
- Test: `app/components/sections/PillarOrbit.test.tsx`
- Modify: `app/components/LandingSections.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `PILLARS` de `site-content`; `prefersReducedMotion` de `motion/useGsap`.
- Produces: `PillarOrbit` (default export, componente de cliente, sem props). `id="recursos"`, `data-testid="landing-section-recursos"`.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/PillarOrbit.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { PILLARS } from "../site-content";
import PillarOrbit from "./PillarOrbit";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("PillarOrbit", () => {
  it("mantém a âncora usada pelo navbar", () => {
    render(<PillarOrbit />);

    expect(screen.getByTestId("landing-section-recursos")).toHaveAttribute(
      "id",
      "recursos",
    );
  });

  it("mostra os quatro pilares por inteiro, sem esconder nenhum", () => {
    render(<PillarOrbit />);

    PILLARS.items.forEach((pillar) => {
      expect(
        screen.getByRole("heading", { name: pillar.title }),
      ).toBeVisible();
      expect(screen.getByText(pillar.body)).toBeVisible();
    });
  });

  it("não usa tabs nem esconde conteúdo atrás de interação", () => {
    render(<PillarOrbit />);

    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });

  it("esconde a íris decorativa dos leitores de tela", () => {
    const { container } = render(<PillarOrbit />);

    expect(container.querySelector(".pillar-orbit__iris")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("não gira o destaque sob movimento reduzido", () => {
    const { container } = render(<PillarOrbit />);

    expect(container.querySelector(".pillar-orbit")).toHaveAttribute(
      "data-cycling",
      "false",
    );
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/PillarOrbit.test.tsx`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/PillarOrbit.tsx`:

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../motion/useGsap";
import { PILLARS } from "../site-content";

const CYCLE_MS = 6000;

/**
 * Recursos como composição orbital: uma íris à esquerda e os quatro pilares
 * à direita em degraus, ligados por linhas finas. Nada é escondido — o
 * destaque só acende a ligação correspondente, então não há tab, não há
 * acordeão e a leitura por teclado é a natural do documento.
 */
export default function PillarOrbit(): React.JSX.Element {
  const [active, setActive] = useState(0);
  const [cycling, setCycling] = useState(false);
  const engagedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    setCycling(true);
    const timer = setInterval(() => {
      if (engagedRef.current) return;
      setActive((current) => (current + 1) % PILLARS.items.length);
    }, CYCLE_MS);

    return () => clearInterval(timer);
  }, []);

  const engage = (index: number) => {
    engagedRef.current = true;
    setActive(index);
    setCycling(false);
  };

  return (
    <section
      id="recursos"
      className="section pillar-orbit"
      data-testid="landing-section-recursos"
      data-cycling={String(cycling)}
      aria-labelledby="recursos-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{PILLARS.eyebrow}</p>
        <h2 id="recursos-titulo" className="section__title">
          {PILLARS.title}
        </h2>
      </header>

      <div className="pillar-orbit__field">
        <svg
          className="pillar-orbit__iris"
          viewBox="0 0 200 200"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <radialGradient id="pillar-iris-core">
              <stop offset="0%" stopColor="var(--signal-hot)" />
              <stop offset="55%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <circle
            className="pillar-orbit__iris-ring"
            cx="100"
            cy="100"
            r="82"
          />
          <circle
            className="pillar-orbit__iris-ring"
            cx="100"
            cy="100"
            r="60"
          />
          {/* Estrias radiais: a textura de íris da hero, reduzida a linhas. */}
          {Array.from({ length: 36 }, (_, index) => {
            const angle = (index / 36) * Math.PI * 2;
            return (
              <line
                key={index}
                className="pillar-orbit__iris-lash"
                x1={100 + Math.cos(angle) * 34}
                y1={100 + Math.sin(angle) * 34}
                x2={100 + Math.cos(angle) * 58}
                y2={100 + Math.sin(angle) * 58}
              />
            );
          })}
          <circle
            className="pillar-orbit__iris-pupil"
            cx="100"
            cy="100"
            r="30"
            fill="url(#pillar-iris-core)"
          />
        </svg>

        <ul className="pillar-orbit__list">
          {PILLARS.items.map((pillar, index) => (
            <li
              key={pillar.title}
              className="pillar-orbit__item"
              data-active={String(index === active)}
              onMouseEnter={() => engage(index)}
              onFocus={() => engage(index)}
            >
              <span className="pillar-orbit__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="pillar-orbit__title">{pillar.title}</h3>
              <p className="section__body">{pillar.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
```

`onMouseEnter` e `onFocus` num `<li>` sem papel interativo servem só para realce; nada depende deles para leitura, então não há requisito de teclado além do foco natural dos links internos — e não existe nenhum aqui.

- [ ] **Step 4: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- 3 · Quatro olhos abertos ------------------------------------------ */

  .pillar-orbit {
    display: grid;
    gap: clamp(2.5rem, 6vw, 4rem);
  }

  .pillar-orbit__field {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    gap: clamp(2rem, 5vw, 4rem);
    align-items: center;
  }

  .pillar-orbit__iris {
    width: min(100%, 26rem);
    aspect-ratio: 1;
    justify-self: center;
  }

  .pillar-orbit__iris-ring {
    fill: none;
    stroke: var(--hairline-strong);
    stroke-width: 1;
  }

  .pillar-orbit__iris-lash {
    stroke: rgb(137 89 255 / 34%);
    stroke-width: 1;
  }

  .pillar-orbit__list {
    display: grid;
    gap: clamp(1.5rem, 3vw, 2.25rem);
  }

  /*
   * Degraus. Cada pilar entra um pouco mais para dentro que o anterior,
   * quebrando a leitura de grade sem esconder nada.
   */
  .pillar-orbit__item {
    position: relative;
    display: grid;
    gap: 0.35rem;
    padding-inline-start: 1.5rem;
    border-inline-start: 1px solid var(--hairline);
    transition: opacity var(--dur-mid) var(--ease-signal),
      transform var(--dur-mid) var(--ease-signal),
      border-color var(--dur-mid) var(--ease-signal);
  }

  .pillar-orbit__item:nth-child(2) {
    margin-inline-start: clamp(0rem, 4vw, 3rem);
  }

  .pillar-orbit__item:nth-child(3) {
    margin-inline-start: clamp(0rem, 2vw, 1.5rem);
  }

  .pillar-orbit__item:nth-child(4) {
    margin-inline-start: clamp(0rem, 6vw, 4.5rem);
  }

  .pillar-orbit__item[data-active="false"] {
    opacity: 0.62;
  }

  .pillar-orbit__item[data-active="true"] {
    border-inline-start-color: var(--accent);
    transform: translateX(0.25rem);
  }

  .pillar-orbit__index {
    font-size: var(--step-label);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.1em;
    color: rgb(179 156 255 / 92%);
  }

  .pillar-orbit__title {
    font-size: 1.15rem;
    font-weight: 620;
    letter-spacing: -0.015em;
  }

  @media (max-width: 900px) {
    .pillar-orbit__field {
      grid-template-columns: minmax(0, 1fr);
    }

    .pillar-orbit__iris {
      width: min(60%, 12rem);
    }

    .pillar-orbit__item {
      margin-inline-start: 0 !important;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pillar-orbit__item {
      transition: none;
      opacity: 1;
      transform: none;
    }
  }
```

- [ ] **Step 5: Trocar a seção legada na composição**

Em `LandingSections.tsx`: importar `PillarOrbit`, remover o `<section id="recursos">` legado, pôr `<PillarOrbit />` no lugar. Remover `PILLARS` das importações se não houver mais uso.

- [ ] **Step 6: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS.

- [ ] **Step 7: Verificar no navegador**

Em 1440px: os quatro pilares aparecem em degraus, todos legíveis; o destaque gira sozinho a cada 6s e para na primeira passada do mouse. Em 900px e abaixo: íris pequena no topo, pilares em coluna sem recuo lateral. Navegar com Tab: nenhum conteúdo fica inacessível. Com movimento reduzido: sem rotação de destaque, todos os pilares em opacidade cheia.

- [ ] **Step 8: Commit**

```bash
git add app/components/sections/PillarOrbit.tsx app/components/sections/PillarOrbit.test.tsx app/components/LandingSections.tsx app/styles/sections.css
git commit -m "feat: recursos em composição orbital sem esconder conteúdo"
```

---

### Task 10: Seção 4 — `SignalRoute`, a rota do sinal

Substitui a seção legada `#como`. Trilha horizontal em desktop, vertical em mobile, com a linha se preenchendo conforme o scroll.

**Files:**
- Create: `app/components/sections/SignalRoute.tsx`
- Test: `app/components/sections/SignalRoute.test.tsx`
- Modify: `app/components/LandingSections.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `HOW` de `site-content`; `useGsap`.
- Produces: `SignalRoute` (default export, componente de cliente, sem props). `id="como"`, `data-testid="landing-section-como"`.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/SignalRoute.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { HOW } from "../site-content";
import SignalRoute from "./SignalRoute";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("SignalRoute", () => {
  it("mantém a âncora usada pelo navbar", () => {
    render(<SignalRoute />);

    expect(screen.getByTestId("landing-section-como")).toHaveAttribute(
      "id",
      "como",
    );
  });

  it("percorre os três passos na ordem", () => {
    render(<SignalRoute />);

    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(3);
    expect(steps[0]).toHaveTextContent(HOW.steps[0].title);
    expect(steps[2]).toHaveTextContent(HOW.steps[2].title);
  });

  it("usa lista ordenada para preservar a sequência sem depender de estilo", () => {
    const { container } = render(<SignalRoute />);

    expect(container.querySelector("ol.signal-route__track")).toBeInTheDocument();
  });

  it("esconde os numerais decorativos dos leitores de tela", () => {
    const { container } = render(<SignalRoute />);

    container
      .querySelectorAll(".signal-route__numeral")
      .forEach((numeral) => expect(numeral).toHaveAttribute("aria-hidden", "true"));
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/SignalRoute.test.tsx`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/SignalRoute.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { HOW } from "../site-content";

/**
 * Entrada → processamento → resultado. A linha que liga as estações é a
 * mesma propagação da onda da hero, achatada em percurso. Sem pin: a
 * explicação não pode ficar atrás de um efeito.
 */
export default function SignalRoute(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      const fill = {
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top 70%",
          end: "bottom 70%",
          scrub: 0.4,
        },
      } as const;

      // A trilha é horizontal no desktop e vertical no mobile, então o
      // preenchimento troca de eixo junto com o layout.
      media.add("(min-width: 861px)", () => {
        gsap.from(".signal-route__line-fill", { scaleX: 0, ...fill });
      });

      media.add("(max-width: 860px)", () => {
        gsap.from(".signal-route__line-fill", { scaleY: 0, ...fill });
      });

      gsap.from(".signal-route__step", {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.18,
        scrollTrigger: { trigger: root, start: "top 72%" },
      });
    }, root);

    root.dataset.motion = "animated";

    return () => {
      context.revert();
      ScrollTrigger.refresh();
      root.dataset.motion = "static";
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="como"
      className="section signal-route"
      data-testid="landing-section-como"
      data-motion="static"
      aria-labelledby="como-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{HOW.eyebrow}</p>
        <h2 id="como-titulo" className="section__title">
          {HOW.title}
        </h2>
      </header>

      <div className="signal-route__field">
        <div className="signal-route__line" aria-hidden="true">
          <span className="signal-route__line-fill" />
        </div>

        <ol className="signal-route__track">
          {HOW.steps.map((step) => (
            <li key={step.number} className="signal-route__step">
              <span className="signal-route__numeral" aria-hidden="true">
                {step.number}
              </span>
              <span className="signal-route__node" aria-hidden="true" />
              <h3 className="signal-route__step-title">{step.title}</h3>
              <p className="section__body">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- 4 · A rota do sinal ----------------------------------------------- */

  .signal-route {
    display: grid;
    gap: clamp(2.5rem, 6vw, 4rem);
    background: linear-gradient(180deg, var(--night), var(--surface) 50%, var(--night));
  }

  .signal-route__field {
    position: relative;
  }

  .signal-route__line {
    position: absolute;
    inset-block-start: 0.55rem;
    inset-inline: 0;
    height: 1px;
    background: var(--hairline);
  }

  .signal-route__line-fill {
    display: block;
    height: 100%;
    transform-origin: left center;
    background: linear-gradient(
      90deg,
      var(--accent),
      var(--signal-hot) 55%,
      var(--signal-cool)
    );
    will-change: transform;
  }

  .signal-route__track {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(1.5rem, 4vw, 3rem);
  }

  .signal-route__step {
    position: relative;
    display: grid;
    gap: 0.5rem;
    align-content: start;
    padding-top: 2.25rem;
  }

  .signal-route__node {
    position: absolute;
    inset-block-start: 0.2rem;
    inset-inline-start: 0;
    width: 0.75rem;
    height: 0.75rem;
    border: 1px solid var(--accent);
    border-radius: 50%;
    background: var(--night);
  }

  .signal-route__numeral {
    position: absolute;
    inset-block-start: -2.5rem;
    inset-inline-end: 0;
    z-index: -1;
    font-size: var(--step-mega);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.05em;
    line-height: 1;
    color: rgb(247 245 255 / 7%);
    pointer-events: none;
  }

  .signal-route__step-title {
    font-size: 1.15rem;
    font-weight: 620;
    letter-spacing: -0.015em;
  }

  @media (max-width: 860px) {
    .signal-route__track {
      grid-template-columns: minmax(0, 1fr);
      gap: 2.5rem;
      padding-inline-start: 1.75rem;
    }

    /* A trilha vira vertical: a linha desce em vez de atravessar. */
    .signal-route__line {
      inset-block: 0.55rem 0;
      inset-inline: 0 auto;
      width: 1px;
      height: auto;
    }

    .signal-route__line-fill {
      width: 100%;
      transform-origin: center top;
    }

    .signal-route__step {
      padding-top: 0;
      padding-inline-start: 0;
    }

    .signal-route__node {
      inset-inline-start: -1.75rem;
      inset-block-start: 0.4rem;
    }

    .signal-route__numeral {
      inset-block-start: -1.5rem;
      font-size: clamp(3rem, 18vw, 5rem);
    }
  }
```

- [ ] **Step 5: Trocar a seção legada na composição**

Em `LandingSections.tsx`: importar `SignalRoute`, remover o `<section id="como">` legado, pôr `<SignalRoute />` no lugar. Remover `HOW` das importações se não houver mais uso.

- [ ] **Step 6: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS.

- [ ] **Step 7: Verificar no navegador**

Em 1440px: a linha se preenche da esquerda para a direita acompanhando a rolagem e os numerais ficam atrás do texto sem prejudicar a leitura. Em 390px: a linha desce vertical, os nós ficam alinhados à esquerda, sem rolagem horizontal. Conferir contraste dos numerais (7% de opacidade) contra o corpo de texto.

- [ ] **Step 8: Commit**

```bash
git add app/components/sections/SignalRoute.tsx app/components/sections/SignalRoute.test.tsx app/components/LandingSections.tsx app/styles/sections.css
git commit -m "feat: processo como rota de sinal horizontal"
```

---

### Task 11: Seção 5 — `Dossier`, a prova

Quebra deliberada de material: sem vidro, sem neon, sem gradiente. Só dado verificável, e nada renderiza para campos `null`.

**Files:**
- Create: `app/components/sections/Dossier.tsx`
- Test: `app/components/sections/Dossier.test.tsx`
- Modify: `app/components/LandingSections.tsx`, `app/components/LandingSections.test.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `PROOF` e `ALERT` de `site-content`.
- Produces: `Dossier` (default export, componente de servidor, sem props). `id="prova"`, `data-testid="section-prova"`.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/Dossier.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PROOF } from "../site-content";
import Dossier from "./Dossier";

describe("Dossier", () => {
  it("lista cada campo verificável do dossiê", () => {
    render(<Dossier />);

    PROOF.entries.forEach((entry) => {
      expect(screen.getByText(entry.label)).toBeVisible();
      expect(screen.getByText(entry.value)).toBeVisible();
    });
  });

  it("cita o cliente em operação com link em nova aba", () => {
    render(<Dossier />);

    const link = screen.getByRole("link", { name: "Fractus.Vamp" });
    expect(link).toHaveAttribute("href", "https://fractusvamp.vercel.app");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("oferece o print do alerta como evidência", () => {
    render(<Dossier />);

    expect(
      screen.getByRole("link", { name: /print/i }),
    ).toHaveAttribute("href", "/trendhunter.jpeg");
  });

  it("não renderiza marcação para dados ainda não confirmados", () => {
    const { container } = render(<Dossier />);

    expect(PROOF.clientCount).toBeNull();
    expect(PROOF.testimonial).toBeNull();
    expect(container.querySelector(".dossier__count")).not.toBeInTheDocument();
    expect(
      container.querySelector(".dossier__testimonial"),
    ).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/Dossier.test.tsx`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/Dossier.tsx`:

```tsx
import { ALERT, PROOF } from "../site-content";

/**
 * Prova. A seção troca de material de propósito: nenhum vidro, nenhum
 * gradiente, nenhum brilho. Depois de sete telas de atmosfera, credibilidade
 * se comunica por contenção. Todo campo sem confirmação é null em
 * site-content e não gera marcação nenhuma aqui.
 */
export default function Dossier(): React.JSX.Element {
  return (
    <section
      id="prova"
      className="section dossier"
      data-testid="section-prova"
      aria-labelledby="prova-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{PROOF.eyebrow}</p>
        <h2 id="prova-titulo" className="section__title">
          {PROOF.title}
        </h2>
      </header>

      <dl className="dossier__ledger">
        {PROOF.entries.map((entry) => (
          <div key={entry.label} className="dossier__row">
            <dt className="section__label">{entry.label}</dt>
            <dd>{entry.value}</dd>
          </div>
        ))}

        {PROOF.client ? (
          <div className="dossier__row">
            <dt className="section__label">{PROOF.client.label}</dt>
            <dd>
              <a
                href={PROOF.client.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                {PROOF.client.name}
              </a>
            </dd>
          </div>
        ) : null}

        {PROOF.clientCount ? (
          <div className="dossier__row dossier__count">
            <dt className="section__label">Clientes ativos</dt>
            <dd>{PROOF.clientCount}</dd>
          </div>
        ) : null}

        <div className="dossier__row">
          <dt className="section__label">Evidência</dt>
          <dd>
            <a
              href={ALERT.sample.proofHref}
              target="_blank"
              rel="noreferrer noopener"
            >
              {ALERT.sample.proofLabel}
            </a>
          </dd>
        </div>
      </dl>

      {PROOF.testimonial ? (
        <blockquote className="dossier__testimonial">
          <p>{PROOF.testimonial.quote}</p>
          <footer>{PROOF.testimonial.name}</footer>
        </blockquote>
      ) : null}
    </section>
  );
}
```

- [ ] **Step 4: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- 5 · Dossiê -------------------------------------------------------- */

  .dossier {
    display: grid;
    gap: clamp(2rem, 5vw, 3rem);
    /* Chapado de propósito: nenhum gradiente, nenhum brilho. */
    background: var(--night);
    border-block: 1px solid var(--hairline);
  }

  .dossier__ledger {
    display: grid;
    margin: 0;
  }

  .dossier__row {
    display: grid;
    grid-template-columns: minmax(0, 16rem) minmax(0, 1fr);
    gap: 1rem clamp(1.5rem, 4vw, 3rem);
    padding-block: 1.25rem;
    border-top: 1px solid var(--hairline);
  }

  .dossier__row:last-child {
    border-bottom: 1px solid var(--hairline);
  }

  .dossier__row dt {
    padding-top: 0.2rem;
  }

  .dossier__row dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    color: var(--ink-dim);
  }

  .dossier__row a {
    color: var(--ink);
    text-underline-offset: 3px;
    text-decoration-color: var(--hairline-strong);
  }

  .dossier__row a:hover {
    text-decoration-color: var(--accent);
  }

  .dossier__testimonial {
    max-width: 46rem;
    margin: 0;
    padding-inline-start: 1.5rem;
    border-inline-start: 2px solid var(--accent);
    font-size: var(--step-quote);
    font-weight: 500;
    letter-spacing: -0.02em;
  }

  .dossier__testimonial footer {
    margin-top: 0.75rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--ink-faint);
  }

  @media (max-width: 700px) {
    .dossier__row {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.35rem;
    }
  }
```

- [ ] **Step 5: Compor e registrar na ordem narrativa**

Em `LandingSections.tsx`, inserir `<Dossier />` depois de `<SignalRoute />`. Em `LandingSections.test.tsx`, acrescentar `"section-prova"` ao `NARRATIVE_ORDER`, depois de `landing-section-como`.

- [ ] **Step 6: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS.

- [ ] **Step 7: Verificar no navegador**

A seção precisa parecer de outro material que as vizinhas — mais sóbria, mais silenciosa. Conferir que os campos `null` não deixam linha vazia nem borda solta. Clicar em "Ver o print original" e confirmar que abre em nova aba. Em 700px e abaixo: rótulo acima do valor, sem colunas espremidas.

- [ ] **Step 8: Commit**

```bash
git add app/components/sections/Dossier.tsx app/components/sections/Dossier.test.tsx app/components/LandingSections.tsx app/components/LandingSections.test.tsx app/styles/sections.css
git commit -m "feat: dossiê de prova com dado verificável e campos condicionais"
```

---

### Task 12: Seção 6 — `Objections`, o tratamento de objeções

**Files:**
- Create: `app/components/sections/Objections.tsx`
- Test: `app/components/sections/Objections.test.tsx`
- Modify: `app/components/LandingSections.tsx`, `app/components/LandingSections.test.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `OBJECTIONS` de `site-content`; `useGsap`.
- Produces: `Objections` (default export, componente de cliente, sem props). `id="duvidas"`, `data-testid="section-duvidas"`.

- [ ] **Step 1: Escrever o teste que falha**

`app/components/sections/Objections.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { OBJECTIONS } from "../site-content";
import Objections from "./Objections";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("Objections", () => {
  it("mostra pergunta e resposta juntas, sem acordeão", () => {
    render(<Objections />);

    OBJECTIONS.items.forEach((item) => {
      expect(screen.getByText(item.question)).toBeVisible();
      expect(screen.getByText(item.answer)).toBeVisible();
    });

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("omite a objeção de preço enquanto não houver preço definido", () => {
    render(<Objections />);

    expect(OBJECTIONS.pricing).toBeNull();
    expect(screen.queryByText(/quanto custa/i)).not.toBeInTheDocument();
  });

  it("usa lista de definição para ligar cada resposta à sua pergunta", () => {
    const { container } = render(<Objections />);

    expect(container.querySelectorAll(".objections__pair")).toHaveLength(
      OBJECTIONS.items.length,
    );
  });
});
```

- [ ] **Step 2: Rodar o teste e confirmar a falha**

Run: `npx vitest run app/components/sections/Objections.test.tsx`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Implementar o componente**

`app/components/sections/Objections.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { OBJECTIONS } from "../site-content";

/**
 * Objeções como página editorial, não como acordeão: a pergunta em tipo
 * grande à esquerda e a resposta calma à direita. Esconder a resposta atrás
 * de um clique só adiciona atrito onde o objetivo é remover atrito.
 */
export default function Objections(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  const items = OBJECTIONS.pricing
    ? [...OBJECTIONS.items, OBJECTIONS.pricing]
    : OBJECTIONS.items;

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;
    const context = gsap.context(() => {
      gsap.from(".objections__pair", {
        opacity: 0,
        y: 24,
        duration: 0.5,
        stagger: 0.12,
        scrollTrigger: { trigger: root, start: "top 75%" },
      });
    }, root);

    root.dataset.motion = "animated";

    return () => {
      context.revert();
      ScrollTrigger.refresh();
      root.dataset.motion = "static";
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="duvidas"
      className="section objections"
      data-testid="section-duvidas"
      data-motion="static"
      aria-labelledby="duvidas-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{OBJECTIONS.eyebrow}</p>
        <h2 id="duvidas-titulo" className="section__title">
          {OBJECTIONS.title}
        </h2>
      </header>

      <dl className="objections__list">
        {items.map((item) => (
          <div key={item.question} className="objections__pair">
            <dt className="objections__question">{item.question}</dt>
            <dd className="objections__answer">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
```

- [ ] **Step 4: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- 6 · Objeções ------------------------------------------------------ */

  .objections {
    display: grid;
    gap: clamp(2.5rem, 6vw, 4rem);
  }

  .objections__list {
    display: grid;
    margin: 0;
  }

  .objections__pair {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: clamp(1rem, 4vw, 3rem);
    padding-block: clamp(1.75rem, 4vw, 2.75rem);
    border-top: 1px solid var(--hairline);
  }

  .objections__pair:last-child {
    border-bottom: 1px solid var(--hairline);
  }

  .objections__question {
    max-width: 20ch;
    font-size: var(--step-quote);
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  .objections__answer {
    max-width: 52ch;
    margin: 0;
    align-self: center;
    color: var(--ink-dim);
  }

  @media (max-width: 780px) {
    .objections__pair {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.75rem;
    }

    .objections__question {
      max-width: none;
    }
  }
```

- [ ] **Step 5: Compor e registrar na ordem narrativa**

Em `LandingSections.tsx`, inserir `<Objections />` depois de `<Dossier />`. Em `LandingSections.test.tsx`, acrescentar `"section-duvidas"` ao `NARRATIVE_ORDER`, antes de `landing-section-contato`.

- [ ] **Step 6: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS.

- [ ] **Step 7: Verificar no navegador**

Em 1440px: pergunta e resposta alinhadas, fios separando os pares. Em 780px e abaixo: empilha com a pergunta acima. Confirmar que nenhuma objeção de preço aparece.

- [ ] **Step 8: Commit**

```bash
git add app/components/sections/Objections.tsx app/components/sections/Objections.test.tsx app/components/LandingSections.tsx app/components/LandingSections.test.tsx app/styles/sections.css
git commit -m "feat: objeções em composição editorial sem acordeão"
```

---

### Task 13: Seção 7 — `FinalCall` e `SiteFooter`

Substitui a seção legada `#contato`. Encerramento monumental sem card, e o rodapé.

**Files:**
- Create: `app/components/sections/FinalCall.tsx`, `app/components/sections/SiteFooter.tsx`
- Test: `app/components/sections/FinalCall.test.tsx`, `app/components/sections/SiteFooter.test.tsx`
- Modify: `app/components/LandingSections.tsx`, `app/components/LandingSections.test.tsx`, `app/styles/sections.css`

**Interfaces:**
- Consumes: `CONTACT`, `FINAL_CTA`, `FOOTER`, `BRAND` de `site-content`.
- Produces: `FinalCall` e `SiteFooter` (default exports, componentes de servidor, sem props). `id="contato"`, `data-testid="landing-section-contato"`; rodapé com `data-testid="site-footer"`.

- [ ] **Step 1: Escrever os testes que falham**

`app/components/sections/FinalCall.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CONTACT, FINAL_CTA } from "../site-content";
import FinalCall from "./FinalCall";

describe("FinalCall", () => {
  it("fecha com a frase forte e o reforço de confiança", () => {
    render(<FinalCall />);

    expect(
      screen.getByRole("heading", { name: FINAL_CTA.title }),
    ).toBeVisible();
    expect(screen.getByText(FINAL_CTA.reassurance)).toBeVisible();
  });

  it("oferece o WhatsApp como ação principal", () => {
    render(<FinalCall />);

    const primary = screen.getByRole("link", {
      name: FINAL_CTA.whatsappLabel,
    });
    expect(primary).toHaveAttribute("href", CONTACT.whatsapp);
    expect(primary).toHaveClass("button--primary");
  });

  it("mantém a ação secundária discreta, fora do estilo de botão", () => {
    render(<FinalCall />);

    const secondary = screen.getByRole("link", {
      name: new RegExp(FINAL_CTA.secondaryLabel),
    });
    expect(secondary).toHaveAttribute("href", CONTACT.app);
    expect(secondary).not.toHaveClass("button");
  });

  it("esconde o Telegram enquanto não houver canal", () => {
    render(<FinalCall />);

    expect(CONTACT.telegram).toBeNull();
    expect(
      screen.queryByRole("link", { name: /Telegram/ }),
    ).not.toBeInTheDocument();
  });

  it("esconde a íris de fundo dos leitores de tela", () => {
    const { container } = render(<FinalCall />);

    expect(container.querySelector(".final-call__iris")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
```

`app/components/sections/SiteFooter.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BRAND, CONTACT, FOOTER } from "../site-content";
import SiteFooter from "./SiteFooter";

describe("SiteFooter", () => {
  it("identifica a marca e o que ela faz", () => {
    render(<SiteFooter />);

    expect(screen.getByText(BRAND.name)).toBeVisible();
    expect(screen.getByText(FOOTER.tagline)).toBeVisible();
  });

  it("repete a navegação como landmark próprio", () => {
    render(<SiteFooter />);

    const nav = screen.getByRole("navigation", { name: FOOTER.navLabel });
    BRAND.nav.forEach((item) => {
      expect(
        screen.getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
    });
    expect(nav).toBeInTheDocument();
  });

  it("mantém o WhatsApp acessível no fim da página", () => {
    render(<SiteFooter />);

    expect(
      screen.getByRole("link", { name: /WhatsApp/ }),
    ).toHaveAttribute("href", CONTACT.whatsapp);
  });
});
```

- [ ] **Step 2: Rodar os testes e confirmar a falha**

Run: `npx vitest run app/components/sections/FinalCall.test.tsx app/components/sections/SiteFooter.test.tsx`
Expected: FAIL — módulos não encontrados.

- [ ] **Step 3: Implementar o `FinalCall`**

`app/components/sections/FinalCall.tsx`:

```tsx
import { CONTACT, FINAL_CTA } from "../site-content";

/**
 * Encerramento. A íris da hero volta, agora sozinha e respirando devagar —
 * o mesmo motivo, sem imagem nenhuma. Sem card: o texto é a composição.
 */
export default function FinalCall(): React.JSX.Element {
  return (
    <section
      id="contato"
      className="section final-call"
      data-testid="landing-section-contato"
      aria-labelledby="contato-titulo"
    >
      <svg
        className="final-call__iris"
        viewBox="0 0 400 400"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id="final-iris-glow">
            <stop offset="0%" stopColor="var(--signal-hot)" stopOpacity="0.5" />
            <stop offset="45%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="190" fill="url(#final-iris-glow)" />
        <circle
          className="final-call__iris-ring"
          cx="200"
          cy="200"
          r="120"
        />
        <circle className="final-call__iris-ring" cx="200" cy="200" r="86" />
      </svg>

      <h2 id="contato-titulo" className="final-call__title">
        {FINAL_CTA.title}
      </h2>
      <p className="final-call__body">{FINAL_CTA.body}</p>

      <div className="final-call__actions">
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

      <a
        className="final-call__secondary"
        href={CONTACT.app}
        target="_blank"
        rel="noreferrer noopener"
      >
        {FINAL_CTA.secondaryLabel} →
      </a>

      <p className="final-call__reassurance">{FINAL_CTA.reassurance}</p>
    </section>
  );
}
```

- [ ] **Step 4: Implementar o `SiteFooter`**

`app/components/sections/SiteFooter.tsx`:

```tsx
import { BRAND, CONTACT, FOOTER } from "../site-content";

export default function SiteFooter(): React.JSX.Element {
  return (
    <footer className="site-footer" data-testid="site-footer">
      <div className="site-footer__brand">
        <p className="site-footer__name">{BRAND.name}</p>
        <p className="site-footer__tagline">{FOOTER.tagline}</p>
      </div>

      <nav className="site-footer__nav" aria-label={FOOTER.navLabel}>
        {BRAND.nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="site-footer__contact">
        <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer noopener">
          WhatsApp
        </a>
        {CONTACT.telegram ? (
          <a href={CONTACT.telegram} target="_blank" rel="noreferrer noopener">
            Telegram
          </a>
        ) : null}
      </div>
    </footer>
  );
}
```

O ano não é renderizado de propósito: `new Date()` em componente de servidor produziria conteúdo variável no cache do Worker sem trazer nada ao usuário.

- [ ] **Step 5: Escrever o CSS**

Acrescentar em `app/styles/sections.css`:

```css
  /* --- 7 · Chega de descobrir depois -------------------------------------- */

  .final-call {
    position: relative;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.85rem;
    min-height: 90svh;
    text-align: center;
    overflow: hidden;
  }

  .final-call__iris {
    position: absolute;
    inset: 50% auto auto 50%;
    z-index: -1;
    width: min(120vh, 90vw);
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    animation: final-call-breathe 8s var(--ease-signal) infinite alternate;
    pointer-events: none;
  }

  .final-call__iris-ring {
    fill: none;
    stroke: var(--hairline);
    stroke-width: 1;
  }

  @keyframes final-call-breathe {
    from {
      opacity: 0.7;
      transform: translate(-50%, -50%) scale(0.94);
    }

    to {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.04);
    }
  }

  .final-call__title {
    max-width: 14ch;
    font-size: var(--step-mega);
    font-weight: 700;
    line-height: 0.98;
    letter-spacing: -0.04em;
    text-wrap: balance;
  }

  .final-call__body {
    max-width: 42ch;
    font-size: var(--step-lead);
    color: var(--ink-dim);
  }

  .final-call__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    justify-content: center;
    margin-top: 0.75rem;
  }

  .final-call__secondary {
    color: var(--ink-dim);
    font-size: 0.95rem;
    font-weight: 600;
    text-decoration: none;
    transition: color var(--dur-fast) ease;
  }

  .final-call__secondary:hover {
    color: var(--ink);
  }

  .final-call__reassurance {
    font-size: 0.85rem;
    color: var(--ink-faint);
  }

  /* --- Rodapé ------------------------------------------------------------ */

  .site-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem clamp(1.5rem, 5vw, 4rem);
    align-items: end;
    justify-content: space-between;
    padding: 3rem var(--rail);
    border-top: 1px solid var(--hairline);
    background: var(--night);
  }

  .site-footer__name {
    font-size: 0.9rem;
    font-weight: 600;
    letter-spacing: 0.16em;
  }

  .site-footer__tagline {
    margin-top: 0.35rem;
    font-size: 0.85rem;
    color: var(--ink-faint);
  }

  .site-footer__nav,
  .site-footer__contact {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem clamp(1rem, 3vw, 2rem);
    font-size: 0.85rem;
  }

  .site-footer a {
    /* Área de toque confortável sem inflar a caixa visual. */
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--ink-dim);
    text-decoration: none;
    transition: color var(--dur-fast) ease;
  }

  .site-footer a:hover {
    color: var(--ink);
  }

  .site-footer :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
    border-radius: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    .final-call__iris {
      animation: none;
    }
  }
```

- [ ] **Step 6: Trocar a seção legada e acrescentar o rodapé**

Em `LandingSections.tsx`: importar `FinalCall` e `SiteFooter`, remover o `<section id="contato">` legado e o import de `GlassSurface` se não houver mais uso, e pôr `<FinalCall />` seguido de `<SiteFooter />` no fim. Ao terminar, o arquivo deve importar apenas os oito componentes de seção mais o rodapé — nenhum dado de `site-content`.

Em `LandingSections.test.tsx`, acrescentar `"site-footer"` ao fim do `NARRATIVE_ORDER`.

- [ ] **Step 7: Rodar os testes e o lint**

```bash
npm test && npm run lint
```

Expected: PASS. Se `page.test.tsx` afirmar textos das seções legadas que já não existem, atualizar essas asserções para o conteúdo atual.

- [ ] **Step 8: Verificar no navegador**

Em 1440px: o título ocupa a tela sem estourar em duas linhas desequilibradas, a íris respira devagar atrás e não compete com o texto. Conferir contraste do botão sobre o brilho da íris. Em 390px: `--step-mega` não gera rolagem horizontal. Com movimento reduzido: a íris fica parada.

- [ ] **Step 9: Commit**

```bash
git add app/components/sections/FinalCall.tsx app/components/sections/FinalCall.test.tsx app/components/sections/SiteFooter.tsx app/components/sections/SiteFooter.test.tsx app/components/LandingSections.tsx app/components/LandingSections.test.tsx app/styles/sections.css
git commit -m "feat: fechamento monumental e rodapé"
```

---

### Task 14: Passagem final — a página como uma experiência só

Nenhuma seção nova. Esta task existe porque código funcionando não é a mesma coisa que página pronta.

**Files:**
- Modify: `app/styles/sections.css`, `app/components/LandingSections.tsx` e componentes de seção, conforme o que a revisão encontrar.
- Modify: `app/page.test.tsx` se restar asserção de conteúdo legado.

**Interfaces:**
- Consumes: tudo das Tasks 1–13.
- Produces: nada novo.

- [ ] **Step 1: Confirmar que não sobrou CSS órfão**

```bash
grep -nE "landing-section|problem-card|pillar-card|step-list|final-cta" app/globals.css app/styles/sections.css
```

Expected: nenhuma ocorrência. Se aparecer alguma, remover — são restos das seções antigas.

- [ ] **Step 2: Confirmar que a hero não foi alterada**

```bash
git diff main --stat -- app/components/CircularRevealHero.tsx app/components/HeroRippleCanvas.tsx app/components/hero-ripple.ts app/components/hero-motion.ts app/components/GlassSurface.tsx app/components/liquid-glass.ts app/components/LiquidGlassNavbar.tsx
```

Expected: saída vazia. Qualquer arquivo listado aqui é uma violação da restrição global e precisa ser revertido.

- [ ] **Step 3: Rodar a suíte inteira, o lint e o build**

```bash
npm test && npm run lint && npm run build
```

Expected: tudo verde. O build precisa concluir — é a única checagem de que o `@import` do `sections.css` resolve em produção.

- [ ] **Step 4: Percorrer a página inteira em três larguras**

`npm run dev`, e percorrer do topo ao rodapé em 1440px, 768px e 390px. Em cada largura, conferir:

- nenhuma barra de rolagem horizontal em nenhum ponto;
- o ritmo alterna respiro e impacto, sem duas seções seguidas com a mesma densidade;
- nenhum salto de layout ao entrar ou sair do pin da seção 2;
- as âncoras do navbar (`#problema`, `#recursos`, `#como`) levam ao lugar certo, com o título abaixo da barra fixa;
- o fundo escurece progressivamente da hero até o rodapé, sem emenda visível entre seções.

- [ ] **Step 5: Percorrer com movimento reduzido**

Ativar "reduzir movimento" no sistema operacional e recarregar. Conferir que toda seção mostra o estado final, que nada fica invisível ou deslocado, e que a aba de rede não baixa o `gsap`.

- [ ] **Step 6: Percorrer só com o teclado**

Do topo ao rodapé com Tab. Conferir que todo link recebe anel de foco visível, que a ordem de foco segue a ordem visual, e que nenhum elemento interativo é alcançável sem estar visível na tela.

- [ ] **Step 7: Medir contraste dos textos secundários**

Nas ferramentas do navegador, inspecionar `--ink-dim` e `--ink-faint` sobre `--night` e sobre `--surface-2`. `--ink-dim` precisa passar em 4.5:1 para corpo de texto. Se `--ink-faint` (42%) reprovar em algum corpo de texto, ele só pode permanecer em rótulos e legendas — mover o que reprovar para `--ink-dim`.

- [ ] **Step 8: Conferir o peso da carga inicial**

Na aba de rede com cache desligado, confirmar que `gsap` só aparece depois do primeiro paint e nunca sob movimento reduzido, e que nenhuma imagem nova entrou na carga inicial — `trendhunter.jpeg` só pode ser baixado ao clicar no link do print.

- [ ] **Step 9: Corrigir o que a revisão apontou e commitar**

```bash
git add -A
git commit -m "polish: ajustes de ritmo, contraste e responsividade da narrativa"
```

---

## Self-review

**Cobertura do spec:** transição (Task 5), problema (6), demonstração (7+8), recursos (9), processo (10), prova (11), objeções (12), CTA e rodapé (13); tokens e camada (1); matemática de scroll (2); GSAP (3); conteúdo (4); revisão integrada (14). Restrições de desempenho e acessibilidade estão nas Global Constraints e verificadas nos Steps 5–8 da Task 14.

**Nomes verificados entre tasks:** `clamp01`, `stageProgress`, `scatterOffset`, `stagger` (Task 2) — `scatterOffset` é consumido na Task 6, `stagger` e `stageProgress` ficam disponíveis para ajuste fino durante a Task 14. `useGsap` e `prefersReducedMotion` (Task 3) são consumidos nas Tasks 6, 8, 9, 10 e 12. `stubReducedMotion` (Task 3) é usado em todos os testes de seção. As chaves de `ALERT.sample` usadas na Task 7 são exatamente as definidas na Task 4. O `data-motion` alterna entre `"static"` e `"animated"` em todos os componentes que o usam.

**Ordem narrativa:** o array `NARRATIVE_ORDER` de `LandingSections.test.tsx` cresce nas Tasks 5, 8, 11, 12 e 13, terminando em `["section-vigilia", "landing-section-problema", "section-alerta", "landing-section-recursos", "landing-section-como", "section-prova", "section-duvidas", "landing-section-contato", "site-footer"]`.
