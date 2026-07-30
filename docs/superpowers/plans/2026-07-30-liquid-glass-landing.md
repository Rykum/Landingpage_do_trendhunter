# Liquid Glass Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Preserve the circular reveal hero as the opening viewport and build a fixed liquid-glass navbar with four scrollable landing sections.

**Architecture:** The route composes three isolated units: a client navbar, the existing reveal hero and a static sections component. The navbar upgrades its standard CSS blur only after measuring its rounded capsule and generating the article-inspired RG displacement map for an inline SVG filter.

**Tech Stack:** Next 16.2, React 19.2, TypeScript 5.9, CSS in app/globals.css, Vitest 4 and Testing Library.

## Global Constraints

- Keep CircularRevealHero as the first visual section and retain its current pointer and reduced-motion behavior.
- Add no dependency, remote API call or new route.
- The experimental SVG backdrop filter belongs to the navbar alone; CSS blur, transparency and the highlight layer are the universal baseline.
- Displacement neutral is 128. Red encodes X displacement and green encodes Y displacement.
- Restore vertical document scrolling while continuing to clip horizontal overflow.
- The four lower sections use semantic section elements, stable IDs and data-testid attributes.
- Every new production behavior starts with a focused test that has been observed failing.

---

## File Structure

| File | Responsibility |
| --- | --- |
| app/components/liquid-glass.ts | Pure RG displacement math and browser rasterization. |
| app/components/liquid-glass.test.ts | Vector, channel and field tests. |
| app/components/LiquidGlassNavbar.tsx | Navigation markup, resize lifecycle and inline SVG filter. |
| app/components/LiquidGlassNavbar.test.tsx | Landmark, anchor and safe fallback tests. |
| app/components/LandingSections.tsx | The four lower, presentational sections. |
| app/components/LandingSections.test.tsx | Section IDs, headings and CTA test. |
| app/page.tsx | Document-level composition. |
| app/page.test.tsx | Complete route composition test. |
| app/components/CircularRevealHero.tsx | Changes only the outer main element to a section. |
| app/globals.css | Vertical scrolling, responsive navbar and landing styles. |

### Task 1: Define the tested displacement-map math

**Files:**

- Create: app/components/liquid-glass.test.ts
- Create: app/components/liquid-glass.ts

**Interfaces:**

- Produces normalizeDisplacementVector(x: number, y: number): { x: number; y: number }.
- Produces encodeDisplacementChannel(component: number): number.
- Produces createRoundedRectDisplacementField(width: number, height: number, bezel: number): Uint8ClampedArray.

- [ ] **Step 1: Write the failing math tests**

Create app/components/liquid-glass.test.ts:

~~~ts
import { describe, expect, it } from "vitest";
import {
  createRoundedRectDisplacementField,
  encodeDisplacementChannel,
  normalizeDisplacementVector,
} from "./liquid-glass";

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

describe("createRoundedRectDisplacementField", () => {
  it("keeps the flat center neutral and moves the left bezel horizontally", () => {
    const pixels = createRoundedRectDisplacementField(20, 12, 4);
    const center = (6 * 20 + 10) * 4;
    const leftBezel = (6 * 20 + 1) * 4;

    expect([...pixels.slice(center, center + 4)]).toEqual([128, 128, 128, 255]);
    expect(pixels[leftBezel]).not.toBe(128);
    expect(pixels[leftBezel + 1]).toBe(128);
  });
});
~~~

- [ ] **Step 2: Verify the test fails for the intended reason**

Run: npm test -- app/components/liquid-glass.test.ts

Expected: Vitest reports that module ./liquid-glass cannot be resolved.

- [ ] **Step 3: Implement only the required math**

Create app/components/liquid-glass.ts with these stable helper contracts:

~~~ts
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
~~~

Implement createRoundedRectDisplacementField as a four-channel Uint8ClampedArray. For every pixel, calculate the nearest bezel direction: horizontal along left/right, vertical along top/bottom and a normalized diagonal in corner bezels. Use a smooth 0-to-1 falloff from the outside edge to the bezel interior. Encode X/Y with encodeDisplacementChannel, set blue to 128 and alpha to 255. The flat interior must remain [128, 128, 128, 255].

- [ ] **Step 4: Verify the test is green**

Run: npm test -- app/components/liquid-glass.test.ts

Expected: 5 passing tests and no warnings.

- [ ] **Step 5: Commit the tested helper**

~~~bash
git add app/components/liquid-glass.ts app/components/liquid-glass.test.ts
git commit -m "feat: add liquid glass displacement math"
~~~

### Task 2: Rasterize bounded displacement maps in the browser

**Files:**

- Modify: app/components/liquid-glass.ts
- Modify: app/components/liquid-glass.test.ts

**Interfaces:**

- Consumes createRoundedRectDisplacementField.
- Produces getDisplacementMapSize(width: number, height: number): { width: number; height: number }.
- Produces createDisplacementMapDataUrl(width: number, height: number, bezel: number): string | null.

- [ ] **Step 1: Add failing dimension tests**

Append this import and suite to app/components/liquid-glass.test.ts:

~~~ts
import { getDisplacementMapSize } from "./liquid-glass";

describe("getDisplacementMapSize", () => {
  it("keeps compact dimensions unchanged", () => {
    expect(getDisplacementMapSize(320, 56)).toEqual({ width: 320, height: 56 });
  });

  it("caps oversized widths while preserving aspect ratio", () => {
    expect(getDisplacementMapSize(1600, 100)).toEqual({ width: 640, height: 40 });
  });
});
~~~

- [ ] **Step 2: Verify the test fails because the helper is absent**

Run: npm test -- app/components/liquid-glass.test.ts

Expected: Vitest reports that getDisplacementMapSize is not exported.

- [ ] **Step 3: Implement sizing and a safe canvas boundary**

Add the following behavior:

~~~ts
const MAX_MAP_WIDTH = 640;

export function getDisplacementMapSize(width: number, height: number) {
  const ratio = Math.min(1, MAX_MAP_WIDTH / Math.max(1, width));
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export function createDisplacementMapDataUrl(
  width: number,
  height: number,
  bezel: number,
): string | null {
  if (typeof document === "undefined") return null;

  const size = getDisplacementMapSize(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const field = createRoundedRectDisplacementField(
    size.width,
    size.height,
    Math.max(1, bezel * (size.width / Math.max(1, width))),
  );
  context.putImageData(new ImageData(field, size.width, size.height), 0, 0);
  return canvas.toDataURL("image/png");
}
~~~

The navbar calls this only inside an effect. A null result is the designed fallback path, never an error.

- [ ] **Step 4: Verify the complete math suite is green**

Run: npm test -- app/components/liquid-glass.test.ts

Expected: 7 passing tests.

- [ ] **Step 5: Commit the rasterizer**

~~~bash
git add app/components/liquid-glass.ts app/components/liquid-glass.test.ts
git commit -m "feat: rasterize navbar displacement maps"
~~~

### Task 3: Create the tested navbar and SVG enhancement lifecycle

**Files:**

- Create: app/components/LiquidGlassNavbar.test.tsx
- Create: app/components/LiquidGlassNavbar.tsx

**Interfaces:**

- Consumes createDisplacementMapDataUrl.
- Produces LiquidGlassNavbar(): React.JSX.Element.
- Renders data-testid liquid-glass-navbar and filter ID liquid-glass-navbar-filter.

- [ ] **Step 1: Write the failing navigation test**

Create app/components/LiquidGlassNavbar.test.tsx:

~~~tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LiquidGlassNavbar from "./LiquidGlassNavbar";

describe("LiquidGlassNavbar", () => {
  it("renders an accessible landmark with landing anchors and a contact CTA", () => {
    render(<LiquidGlassNavbar />);

    expect(
      screen.getByRole("navigation", { name: "Navegação principal" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Visão" })).toHaveAttribute("href", "#vision");
    expect(screen.getByRole("link", { name: "Recursos" })).toHaveAttribute("href", "#features");
    expect(screen.getByRole("link", { name: "Experiência" })).toHaveAttribute("href", "#experience");
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "#contact");
    expect(screen.getByRole("link", { name: "Começar agora" })).toHaveAttribute(
      "href",
      "#contact",
    );
  });
});
~~~

- [ ] **Step 2: Verify the component test fails**

Run: npm test -- app/components/LiquidGlassNavbar.test.tsx

Expected: Vitest reports that ./LiquidGlassNavbar cannot be resolved.

- [ ] **Step 3: Implement the semantic client component**

Create app/components/LiquidGlassNavbar.tsx as a use client component. Render this tree inside a measured capsule:

~~~tsx
<nav aria-label="Navegação principal" data-testid="liquid-glass-navbar">
  <a href="#top" aria-label="Voltar ao início">LUMEN</a>
  <div aria-label="Links principais">
    <a href="#vision">Visão</a>
    <a href="#features">Recursos</a>
    <a href="#experience">Experiência</a>
    <a href="#contact">Contato</a>
  </div>
  <a href="#contact">Começar agora</a>
</nav>
~~~

Render a hidden inline SVG filter with:
- feImage using href={mapUrl} and result="displacement-map".
- feDisplacementMap with in="SourceGraphic", in2="displacement-map", xChannelSelector="R", yChannelSelector="G" and scale="18".

Use a ResizeObserver only when it exists. Measure the capsule with getBoundingClientRect, schedule no more than one map update with requestAnimationFrame, then call createDisplacementMapDataUrl(width, height, 18). On cleanup disconnect the observer and cancel a pending frame. Assign the custom backdrop class only when mapUrl is non-null and CSS.supports("backdrop-filter", "url(#liquid-glass-navbar-filter)") returns true. Any unavailable browser API leaves the baseline class and navigation intact.

- [ ] **Step 4: Verify the component test is green**

Run: npm test -- app/components/LiquidGlassNavbar.test.tsx

Expected: 1 passing test; the absence of ResizeObserver in JSDOM does not produce an error.

- [ ] **Step 5: Commit the navbar**

~~~bash
git add app/components/LiquidGlassNavbar.tsx app/components/LiquidGlassNavbar.test.tsx
git commit -m "feat: add liquid glass navigation"
~~~

### Task 4: Create the four tested landing sections

**Files:**

- Create: app/components/LandingSections.test.tsx
- Create: app/components/LandingSections.tsx

**Interfaces:**

- Produces LandingSections(): React.JSX.Element.
- Produces IDs vision, features, experience and contact.
- Produces data-testid values landing-section-vision, landing-section-features, landing-section-experience and landing-section-contact.

- [ ] **Step 1: Write the failing content structure test**

Create app/components/LandingSections.test.tsx:

~~~tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingSections from "./LandingSections";

describe("LandingSections", () => {
  it("renders four labelled, anchorable landing sections", () => {
    render(<LandingSections />);

    expect(screen.getByTestId("landing-section-vision")).toHaveAttribute("id", "vision");
    expect(screen.getByTestId("landing-section-features")).toHaveAttribute("id", "features");
    expect(screen.getByTestId("landing-section-experience")).toHaveAttribute("id", "experience");
    expect(screen.getByTestId("landing-section-contact")).toHaveAttribute("id", "contact");
    expect(
      screen.getByRole("heading", { name: "A matéria encontra o movimento" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar uma conversa" })).toHaveAttribute(
      "href",
      "mailto:hello@lumen.studio",
    );
  });
});
~~~

- [ ] **Step 2: Verify it fails because the component does not exist**

Run: npm test -- app/components/LandingSections.test.tsx

Expected: Vitest reports that ./LandingSections cannot be resolved.

- [ ] **Step 3: Implement the static narrative**

Create app/components/LandingSections.tsx with four section elements. The first section uses:

~~~tsx
<section id="vision" data-testid="landing-section-vision">
  <p>Interface sensorial</p>
  <h2>A matéria encontra o movimento</h2>
  <p>Uma linguagem visual que faz profundidade, luz e intenção parecerem uma só coisa.</p>
</section>
~~~

The features section includes three articles named Refração controlada, Movimento responsivo and Profundidade sem ruído. The experience section contains the sequence 01 Ver, 02 Sentir, 03 Avançar. The contact section contains the heading Pronto para atravessar a superfície? and a link with text Iniciar uma conversa and href mailto:hello@lumen.studio.

- [ ] **Step 4: Verify the section test is green**

Run: npm test -- app/components/LandingSections.test.tsx

Expected: 1 passing test.

- [ ] **Step 5: Commit the sections**

~~~bash
git add app/components/LandingSections.tsx app/components/LandingSections.test.tsx
git commit -m "feat: add landing content sections"
~~~

### Task 5: Integrate the route and add responsive styles

**Files:**

- Modify: app/page.test.tsx
- Modify: app/page.tsx
- Modify: app/components/CircularRevealHero.tsx
- Modify: app/globals.css

**Interfaces:**

- Consumes LiquidGlassNavbar, CircularRevealHero and LandingSections.
- Produces one route-level main element with class landing-page.

- [ ] **Step 1: Write the failing complete-page route test**

Replace the current route assertion in app/page.test.tsx with:

~~~tsx
it("renders navigation, the reveal hero and four landing sections", () => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false })));

  render(<Page />);

  expect(screen.getByTestId("liquid-glass-navbar")).toBeInTheDocument();
  expect(screen.getByTestId("circular-reveal-hero")).toHaveAttribute("id", "top");
  expect(screen.getByTestId("landing-section-vision")).toBeInTheDocument();
  expect(screen.getByTestId("landing-section-features")).toBeInTheDocument();
  expect(screen.getByTestId("landing-section-experience")).toBeInTheDocument();
  expect(screen.getByTestId("landing-section-contact")).toBeInTheDocument();
});
~~~

- [ ] **Step 2: Verify the route test fails on the missing navbar**

Run: npm test -- app/page.test.tsx

Expected: the liquid-glass-navbar assertion fails.

- [ ] **Step 3: Compose the page without nested main landmarks**

Update app/page.tsx:

~~~tsx
import CircularRevealHero from "./components/CircularRevealHero";
import LandingSections from "./components/LandingSections";
import LiquidGlassNavbar from "./components/LiquidGlassNavbar";

export default function Page() {
  return (
    <main className="landing-page">
      <LiquidGlassNavbar />
      <CircularRevealHero />
      <LandingSections />
    </main>
  );
}
~~~

Change only the outer JSX tag in CircularRevealHero.tsx from main to section. Give it id="top" and aria-label="Experiência de abertura"; retain the existing ref, data-testid and all pointer handlers.

- [ ] **Step 4: Add exact baseline and enhancement CSS**

Update the body rule to:

~~~css
body {
  background: #070311;
  overflow-x: hidden;
  overflow-y: auto;
}
~~~

Add a landing-page minimum height. Make the navbar fixed with top spacing, z-index 10 and pointer-events none; re-enable pointer events on its capsule. The capsule uses width min(92vw, 72rem), min-height 3.5rem, a 999px radius, translucent #0f0a20 background, white 28 percent border, 18px blur and 145 percent saturation. Add an inset white edge and a non-interactive pseudo-element with a pale blue-white top gradient as its specular highlight.

Add the custom filter only through .liquid-glass-navbar__capsule--refracting { backdrop-filter: url("#liquid-glass-navbar-filter"); }. The lower .landing-section rule uses min-height 76svh, scroll-margin-top 6rem, responsive blue-magenta radial gradients and glass-like standard CSS cards. Below 700px, keep the CTA visible, make navigation links horizontally scrollable and stack grids. In prefers-reduced-motion, disable decorative transitions and smooth scrolling.

- [ ] **Step 5: Verify route integration and the original hero behavior**

Run: npm test -- app/page.test.tsx app/components/CircularRevealHero.test.tsx app/components/hero-motion.test.ts

Expected: the route test and every existing reveal test pass.

- [ ] **Step 6: Commit the integration**

~~~bash
git add app/page.tsx app/page.test.tsx app/components/CircularRevealHero.tsx app/globals.css
git commit -m "feat: compose liquid glass landing page"
~~~

### Task 6: Verify the complete experience

**Files:**

- Modify only if a test, lint or build command identifies a specific correction.

**Interfaces:**

- Verifies every interface created in Tasks 1 through 5.

- [ ] **Step 1: Run all tests**

Run: npm test

Expected: all Vitest suites pass with zero failures.

- [ ] **Step 2: Run lint**

Run: npm run lint

Expected: ESLint exits with code 0.

- [ ] **Step 3: Build production output**

Run: npm run build

Expected: the Vinext build exits with code 0.

- [ ] **Step 4: Perform visual verification**

Run: npm run dev

At desktop width in Chromium, confirm the navbar overlays the hero, the custom filter is confined to the capsule, resize does not flicker and anchor targets clear the fixed bar. At below 700px, confirm the compact link row and CTA stay usable. Disable the enhancement class or inspect a non-Chromium browser to confirm the blur, border and navigation remain legible and functional.
