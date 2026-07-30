# Hero Circular Reveal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a full-viewport hero where a soft 360 px circular focus follows the pointer and reveals `image 19.jpg` over the fixed `ualpape 2.jpg` base image.

**Architecture:** Use a single client component with two immobile, identically framed CSS background layers. Pointer events update target coordinates while one `requestAnimationFrame` loop interpolates position and radius into CSS custom properties consumed by a radial mask. Pure geometry/interpolation helpers and the interaction component are covered by Vitest.

**Tech Stack:** Vinext/React, TypeScript, CSS radial masks, Pointer Events, Vitest, Testing Library, OpenAI Sites.

## Global Constraints

- The hero occupies the full visible viewport and contains no copy, navigation, buttons, or additional sections.
- `ualpape 2.jpg` is the always-visible base; `image 19.jpg` is revealed only by the circular mask.
- Both image layers remain fixed in place and use identical centered `cover` framing.
- The active reveal diameter is approximately 360 px with a soft fade edge.
- Pointer entry opens the reveal, movement follows with subtle inertia, and pointer exit closes it at the last position.
- Touch opens a temporary reveal without blocking future page scrolling.
- `prefers-reduced-motion: reduce` removes inertia and shortens transitions.
- Unsupported CSS masks fall back to the intact base image.

---

## File Structure

- `package.json` — generated project scripts plus test dependencies and `test` script.
- `app/layout.tsx` — site-specific title and description.
- `app/page.tsx` — route entry rendering only the hero.
- `app/globals.css` — reset, full-viewport layout, layered backgrounds, radial mask, fallback, and reduced-motion rules.
- `app/components/CircularRevealHero.tsx` — pointer/touch state, animation loop, and CSS variable updates.
- `app/components/hero-motion.ts` — pure coordinate and interpolation helpers.
- `app/components/hero-motion.test.ts` — unit tests for pure motion math.
- `app/components/CircularRevealHero.test.tsx` — interaction and accessibility tests.
- `test/setup.ts` — Testing Library cleanup and DOM matchers.
- `vitest.config.ts` — jsdom test environment and React transform.
- `public/hero-base.jpg` — local copy of `ualpape 2.jpg`.
- `public/hero-reveal.jpg` — local copy of `image 19.jpg`.

### Task 1: Bootstrap the site and test harness

**Files:**
- Create through the Sites initializer: `package.json`, `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `.openai/hosting.json`
- Create: `public/hero-base.jpg`
- Create: `public/hero-reveal.jpg`
- Create: `vitest.config.ts`
- Create: `test/setup.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: the empty repository and the two source images in `C:\Users\Ppica\Downloads`.
- Produces: a runnable Vinext app, `npm test`, and stable public asset URLs `/hero-base.jpg` and `/hero-reveal.jpg`.

- [ ] **Step 1: Initialize the project once**

Run:

```powershell
bash "C:/Users/Ppica/.codex/plugins/cache/openai-bundled/sites/0.1.31/scripts/init-site.sh" "$PWD"
```

Expected: dependencies install successfully and `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, and `.openai/hosting.json` exist.

- [ ] **Step 2: Add the supplied image assets**

Run:

```powershell
Copy-Item -LiteralPath 'C:\Users\Ppica\Downloads\ualpape 2.jpg' -Destination 'public\hero-base.jpg'
Copy-Item -LiteralPath 'C:\Users\Ppica\Downloads\image 19.jpg' -Destination 'public\hero-reveal.jpg'
```

Expected: both files exist in `public` and retain their original byte sizes.

- [ ] **Step 3: Install the test dependencies**

Run:

```powershell
npm install --save-dev vitest jsdom @testing-library/react @testing-library/jest-dom
```

Add this script to `package.json`:

```json
{
  "scripts": {
    "test": "vitest run"
  }
}
```

- [ ] **Step 4: Add the Vitest configuration**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
  },
});
```

Create `test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());
```

- [ ] **Step 5: Verify the empty test harness**

Run:

```powershell
npm test
```

Expected: Vitest starts successfully and reports no test files rather than a configuration or transform error.

- [ ] **Step 6: Commit the bootstrap**

Run:

```powershell
git add package.json package-lock.json app public vitest.config.ts test .openai/hosting.json
git commit -m "chore: bootstrap animated hero site"
```

### Task 2: Implement motion math with TDD

**Files:**
- Create: `app/components/hero-motion.test.ts`
- Create: `app/components/hero-motion.ts`

**Interfaces:**
- Consumes: pointer client coordinates and an element rectangle.
- Produces: `RevealPoint`, `relativePoint(clientX, clientY, rect)`, and `easeTo(current, target, amount)`.

- [ ] **Step 1: Write the failing helper tests**

Create `app/components/hero-motion.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { easeTo, relativePoint } from "./hero-motion";

describe("relativePoint", () => {
  const rect = {
    left: 100,
    top: 50,
    right: 500,
    bottom: 250,
    width: 400,
    height: 200,
    x: 100,
    y: 50,
    toJSON: () => ({}),
  } as DOMRect;

  it("returns coordinates relative to the hero", () => {
    expect(relativePoint(260, 140, rect)).toEqual({ x: 160, y: 90 });
  });

  it("clamps coordinates to the hero bounds", () => {
    expect(relativePoint(20, 400, rect)).toEqual({ x: 0, y: 200 });
  });
});

describe("easeTo", () => {
  it("moves by the requested fraction", () => {
    expect(easeTo(20, 100, 0.2)).toBe(36);
  });

  it("returns the target when the amount is one", () => {
    expect(easeTo(20, 100, 1)).toBe(100);
  });
});
```

- [ ] **Step 2: Run the tests and confirm the expected failure**

Run:

```powershell
npm test -- app/components/hero-motion.test.ts
```

Expected: FAIL because `./hero-motion` does not exist.

- [ ] **Step 3: Add the minimal helper implementation**

Create `app/components/hero-motion.ts`:

```ts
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
```

- [ ] **Step 4: Run the helper tests**

Run:

```powershell
npm test -- app/components/hero-motion.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Commit the tested motion helpers**

Run:

```powershell
git add app/components/hero-motion.ts app/components/hero-motion.test.ts
git commit -m "test: define circular reveal motion math"
```

### Task 3: Build the interactive reveal component with TDD

**Files:**
- Create: `app/components/CircularRevealHero.test.tsx`
- Create: `app/components/CircularRevealHero.tsx`

**Interfaces:**
- Consumes: `relativePoint` and `easeTo` from `hero-motion.ts`.
- Produces: default React component `CircularRevealHero` and CSS variables `--reveal-x`, `--reveal-y`, and `--reveal-radius`.

- [ ] **Step 1: Write the failing pointer interaction test**

Create `app/components/CircularRevealHero.test.tsx`:

```tsx
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CircularRevealHero from "./CircularRevealHero";

let frame: FrameRequestCallback | undefined;

beforeEach(() => {
  frame = undefined;
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      frame = callback;
      return 1;
    }),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
});

describe("CircularRevealHero", () => {
  it("updates the reveal position and radius for a mouse pointer", () => {
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 50,
      right: 900,
      bottom: 650,
      width: 800,
      height: 600,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    fireEvent.pointerEnter(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    fireEvent.pointerMove(hero, {
      clientX: 280,
      clientY: 190,
      pointerType: "mouse",
    });
    act(() => frame?.(16));

    expect(hero.style.getPropertyValue("--reveal-x")).toBe("180px");
    expect(hero.style.getPropertyValue("--reveal-y")).toBe("140px");
    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("180px");

    fireEvent.pointerLeave(hero, { pointerType: "mouse" });
    act(() => frame?.(32));
    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("0px");
  });

  it("marks both image layers as decorative", () => {
    render(<CircularRevealHero />);
    expect(screen.getAllByRole("presentation")).toHaveLength(2);
  });

  it("opens the reveal at a touch point", () => {
    render(<CircularRevealHero />);
    const hero = screen.getByTestId("circular-reveal-hero");

    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(hero, {
      clientX: 420,
      clientY: 260,
      pointerType: "touch",
    });
    act(() => frame?.(16));

    expect(hero.style.getPropertyValue("--reveal-x")).toBe("420px");
    expect(hero.style.getPropertyValue("--reveal-y")).toBe("260px");
    expect(hero.style.getPropertyValue("--reveal-radius")).toBe("180px");
  });
});
```

- [ ] **Step 2: Run the test and confirm the expected failure**

Run:

```powershell
npm test -- app/components/CircularRevealHero.test.tsx
```

Expected: FAIL because `CircularRevealHero.tsx` does not exist.

- [ ] **Step 3: Implement the component**

Create `app/components/CircularRevealHero.tsx`:

```tsx
"use client";

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
} from "react";
import { easeTo, relativePoint, type RevealPoint } from "./hero-motion";

type RevealStyle = CSSProperties & {
  "--reveal-x": string;
  "--reveal-y": string;
  "--reveal-radius": string;
};

const OPEN_RADIUS = 180;
const TOUCH_VISIBLE_MS = 720;

export default function CircularRevealHero() {
  const heroRef = useRef<HTMLElement>(null);
  const targetPoint = useRef<RevealPoint>({ x: 0, y: 0 });
  const currentPoint = useRef<RevealPoint>({ x: 0, y: 0 });
  const targetRadius = useRef(0);
  const currentRadius = useRef(0);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const positionEase = reduceMotion ? 1 : 0.16;
    const radiusEase = reduceMotion ? 1 : 0.13;
    let animationFrame = 0;

    const renderFrame = () => {
      currentPoint.current = {
        x: easeTo(currentPoint.current.x, targetPoint.current.x, positionEase),
        y: easeTo(currentPoint.current.y, targetPoint.current.y, positionEase),
      };
      currentRadius.current = easeTo(
        currentRadius.current,
        targetRadius.current,
        radiusEase,
      );

      hero.style.setProperty("--reveal-x", `${currentPoint.current.x}px`);
      hero.style.setProperty("--reveal-y", `${currentPoint.current.y}px`);
      hero.style.setProperty(
        "--reveal-radius",
        `${Math.abs(currentRadius.current) < 0.1 ? 0 : currentRadius.current}px`,
      );

      animationFrame = requestAnimationFrame(renderFrame);
    };

    animationFrame = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  useEffect(
    () => () => {
      if (touchTimer.current) clearTimeout(touchTimer.current);
    },
    [],
  );

  const updatePoint = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    targetPoint.current = relativePoint(event.clientX, event.clientY, rect);
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    updatePoint(event);
    currentPoint.current = targetPoint.current;
    targetRadius.current = OPEN_RADIUS;
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    updatePoint(event);
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") targetRadius.current = 0;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") return;
    updatePoint(event);
    currentPoint.current = targetPoint.current;
    targetRadius.current = OPEN_RADIUS;
    if (touchTimer.current) clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => {
      targetRadius.current = 0;
    }, TOUCH_VISIBLE_MS);
  };

  const initialStyle: RevealStyle = {
    "--reveal-x": "50%",
    "--reveal-y": "50%",
    "--reveal-radius": "0px",
  };

  return (
    <main
      ref={heroRef}
      className="reveal-hero"
      data-testid="circular-reveal-hero"
      style={initialStyle}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
    >
      <div className="hero-image hero-image--base" role="presentation" />
      <div className="hero-image hero-image--reveal" role="presentation" />
    </main>
  );
}
```

- [ ] **Step 4: Run the component and helper tests**

Run:

```powershell
npm test
```

Expected: 7 tests pass.

- [ ] **Step 5: Commit the component**

Run:

```powershell
git add app/components/CircularRevealHero.tsx app/components/CircularRevealHero.test.tsx
git commit -m "feat: add pointer-driven circular reveal"
```

### Task 4: Integrate the full-viewport visual design

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Delete: `app/_sites-preview/` if generated
- Modify: `package.json` and `package-lock.json` if removing `react-loading-skeleton`

**Interfaces:**
- Consumes: default `CircularRevealHero` component and public image URLs.
- Produces: the complete one-route hero, identical image framing, soft radial fade, mask fallback, responsive behavior, and site metadata.

- [ ] **Step 1: Replace the starter page**

Set `app/page.tsx` to:

```tsx
import CircularRevealHero from "./components/CircularRevealHero";

export default function Page() {
  return <CircularRevealHero />;
}
```

- [ ] **Step 2: Add the final hero styles**

Set `app/globals.css` to:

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
    overflow: hidden;
  }
}

@layer page {
  .reveal-hero {
    --reveal-x: 50%;
    --reveal-y: 50%;
    --reveal-radius: 0px;
    position: relative;
    width: 100%;
    height: 100vh;
    height: 100svh;
    overflow: hidden;
    isolation: isolate;
    background: #070311;
    cursor: crosshair;
    touch-action: pan-y;
  }

  .hero-image {
    position: absolute;
    inset: 0;
    background-position: center;
    background-repeat: no-repeat;
    background-size: cover;
    pointer-events: none;
    user-select: none;
  }

  .hero-image--base {
    z-index: 0;
    background-image: url("/hero-base.jpg");
  }

  .hero-image--reveal {
    z-index: 1;
    background-image: url("/hero-reveal.jpg");
    opacity: 0;
  }

  @supports ((mask-image: radial-gradient(circle, #000, transparent)) or
    (-webkit-mask-image: radial-gradient(circle, #000, transparent))) {
    .hero-image--reveal {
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

  @media (prefers-reduced-motion: reduce) {
    .reveal-hero {
      cursor: default;
    }
  }
}
```

- [ ] **Step 3: Replace starter metadata**

Set `app/layout.tsx` metadata to:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veil of Eyes",
  description:
    "Uma experiência visual interativa revelada pelo movimento do cursor.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

If the generated Vinext starter exports metadata without the Next type, preserve its supported export shape while using the exact title and description above.

- [ ] **Step 4: Remove starter-only UI**

Delete `app/_sites-preview` and remove its imports. If `react-loading-skeleton` has no remaining imports, run:

```powershell
npm uninstall react-loading-skeleton
```

Remove any `codex-preview` metadata marker from the starter.

- [ ] **Step 5: Run all automated tests**

Run:

```powershell
npm test
```

Expected: all 7 tests pass.

- [ ] **Step 6: Commit the integrated hero**

Run:

```powershell
git add app package.json package-lock.json
git commit -m "feat: finish full-screen reveal hero"
```

### Task 5: Production validation

**Files:**
- Modify only files implicated by a real test or build failure.

**Interfaces:**
- Consumes: the completed hero.
- Produces: a passing test suite and a Cloudflare-compatible production build.

- [ ] **Step 1: Start the development server in a retained session**

Run:

```powershell
npm run dev
```

Keep the process alive and note the exact Local URL it prints.

- [ ] **Step 2: Open the local preview once**

Open the exact Local URL in the Codex browser. Do not perform screenshots, DOM inspection, clicking, or resizing because browser QA was not requested.

- [ ] **Step 3: Run the fresh test suite**

Run:

```powershell
npm test
```

Expected: all tests pass with zero failures.

- [ ] **Step 4: Run the production build**

Run:

```powershell
npm run build
```

Expected: compilation and production output complete successfully. Fix only actual reported failures, then rerun tests and build.

- [ ] **Step 5: Review the final diff**

Run:

```powershell
git status --short
git diff --check
git diff --stat HEAD
```

Expected: no whitespace errors and no unrelated files.

- [ ] **Step 6: Commit validation fixes if needed**

When validation required code changes:

```powershell
git add app package.json package-lock.json vitest.config.ts test
git commit -m "fix: resolve production validation issues"
```

### Task 6: Save and publish the Sites version

**Files:**
- Modify: `.openai/hosting.json` only when the Sites flow provides a real opaque `project_id`.

**Interfaces:**
- Consumes: the exact verified Git commit and `.openai/hosting.json`.
- Produces: a saved Sites version and a production URL.

- [ ] **Step 1: Invoke the hosting workflow**

Read and follow `sites:sites-hosting` completely. Reuse an existing `project_id`; create a site only if `.openai/hosting.json` contains none, and persist the returned ID unchanged.

- [ ] **Step 2: Push the exact verified source state**

Use the short-lived Sites repository credential only for the push command. Do not print or persist the token. Confirm that the pushed commit SHA equals:

```powershell
git rev-parse HEAD
```

- [ ] **Step 3: Save the version**

Create the Sites version using the exact pushed commit SHA and the project ID from `.openai/hosting.json`.

- [ ] **Step 4: Deploy safely**

Use the owner-only deployment path when Sites verifies that the current caller is the sole viewer. If the site is public, shared, or unverifiable, stop and obtain explicit deployment approval before using the open-world deployment tool.

- [ ] **Step 5: Confirm deployment**

If deployment is non-terminal, poll its status until it succeeds or fails. On success, return the production URL; on failure, report the Sites failure message and identifiers.

- [ ] **Step 6: Stop the retained development server**

Stop only the process started in Task 5 after hosting finishes.
