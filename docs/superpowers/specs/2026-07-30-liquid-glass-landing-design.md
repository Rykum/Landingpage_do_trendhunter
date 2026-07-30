# Liquid Glass Landing Page Design

## Objective

Extend the existing React landing page into a scrollable experience while preserving the pointer-driven `CircularRevealHero` as its first viewport. Add a fixed navigation bar over that hero which applies the article's liquid-glass principles in Chromium and a visually equivalent CSS fallback elsewhere. Provide four intentional content sections below the hero.

## Product Decisions

- The current `CircularRevealHero` remains the first page section and continues to own its existing pointer-reveal behavior.
- The navbar stays fixed at the top of the viewport, so it overlays the hero on load and remains available during the rest of the page.
- The navbar is the sole user-interface surface that receives the experimental SVG refraction filter. Cards and sections reuse the glass language with ordinary CSS blur and gradients, avoiding repeated expensive filters.
- The landing page will use Portuguese showcase copy and links that scroll to in-page sections. The primary CTA will target the final section rather than a missing external route.

## Visual Direction

Keep the existing dark, reflective blue-magenta atmosphere. The navbar has a rounded capsule silhouette with three layers:

1. A translucent, slightly saturated base so text remains legible before JavaScript runs.
2. A refracted backdrop in Chromium, driven by a rounded-rectangle displacement map and an SVG `feDisplacementMap` filter.
3. A non-interactive specular layer: a soft white-blue edge highlight that establishes the curved-glass rim without reducing contrast.

Each lower section uses large breathing room, strong white typography, blue/magenta gradients and restrained translucent panels. It must read as one landing page rather than as four independent component demos.

## Page Structure

`app/page.tsx` will compose these regions in document order:

1. `LiquidGlassNavbar`, rendered first and fixed above the document.
2. `CircularRevealHero`, unchanged as the first visual viewport and given the `id="top"` anchor.
3. `section#vision` — an editorial introduction that explains the liquid interface direction.
4. `section#features` — a small feature grid describing refraction, movement and visual depth.
5. `section#experience` — an alternating feature or metrics strip that continues the story without extra interaction.
6. `section#contact` — final call to action, reached by the navbar CTA.

The four sections will each have an accessible heading, a stable `data-testid`, and `scroll-margin-top` sufficient to prevent the fixed navbar from covering their headings.

## Component Boundaries

### `LiquidGlassNavbar`

A client component responsible only for navigation presentation and lifecycle of the SVG displacement image.

- Renders a semantic `<nav aria-label="Navegação principal">`, a brand link, four anchor links, and a CTA to `#contact`.
- Uses a `ResizeObserver` on its glass capsule. Its first render deliberately uses the ordinary CSS fallback; after a measurement, it creates or refreshes the displacement image.
- Renders an inline, hidden SVG `<filter>` with `feImage` and `feDisplacementMap`. The filter ID is stable and unique to this navbar.
- Adds an enhancement class only when the image is available and the browser reports support for SVG URLs in `backdrop-filter`.
- Keeps all interactive controls outside of decorative SVG and highlight layers.

### `liquid-glass` utility

A focused module with the vector math that converts a rounded-rectangle bezel into a PNG data URL.

- Represents neutral displacement with channel value `128`, as described in the source article.
- Writes X displacement to red and Y displacement to green; blue remains neutral and alpha stays opaque.
- Uses a convex, squircle-like edge falloff. Vectors are strongest inside the bezel and approach neutral before the flat center, avoiding a visible hard seam.
- Caps the generated bitmap at an implementation-defined practical maximum and uses a single CSS-pixel resolution. The SVG filter's `scale` restores the intended visual displacement without generating large high-DPI textures.
- Exposes small pure helpers for normalizing a vector and encoding it into an 8-bit channel, so the non-canvas math can be unit-tested.

### Landing sections

A presentational component or data-driven markup used by `Page`. It owns the four section IDs, copy and decorative CSS classes, but no browser APIs. Keeping it separate ensures the reveal hero remains isolated from the new scrolling content.

## Filter and Fallback Behavior

The baseline navbar uses normal `backdrop-filter: blur(...) saturate(...)` and a translucent background. The enhancement supplies the SVG filter URL only inside feature detection for `backdrop-filter: url(#liquid-glass-navbar-filter)`.

In capable Chromium browsers, the generated RG image is loaded with `feImage`, used by `feDisplacementMap`, and applied to the navbar backdrop. A pseudo-element supplies the subtle specular highlight so it remains easy to tune separately from refraction. The filter image is sized to the measured capsule because SVG backdrop filters do not automatically resize their input images.

In Safari, Firefox, older Chromium versions, server rendering and any browser failure, the enhancement is absent. Users receive the same layout, a blurred transparent surface, border highlight and accessible navigation. No feature is blocked by this fallback.

## Interaction, Motion and Accessibility

- Navbar links use native anchors and preserve standard keyboard navigation.
- All navigation controls have visible `:focus-visible` styling with sufficient contrast.
- Decorative SVG and specular layers are `aria-hidden` and do not capture pointer events.
- Mobile layout collapses the text links into a compact horizontal, scrollable navigation row; it never hides the final CTA.
- `prefers-reduced-motion` removes decorative transitions and scroll behavior remains browser-native.
- The navbar's base fill is opaque enough for link contrast over either hero image and lower-section gradients.

## Failure Handling and Performance

- If `ResizeObserver`, Canvas 2D, or SVG backdrop filters are unavailable, the component leaves the baseline CSS in place and does not throw.
- A resize schedules at most one map regeneration per animation frame. Map generation does not occur on pointer movement or scroll.
- The component disconnects its observer and cancels pending animation frames during unmount.
- The current reveal hero stays intact; page-level CSS changes body overflow from locked to vertically scrollable while retaining horizontal clipping.

## Test Strategy

1. Update the route test to assert that the circular reveal hero, liquid-glass navbar and all four lower section anchors render together.
2. Add a `LiquidGlassNavbar` component test covering the navigation landmark, the `#vision`, `#features`, `#experience`, `#contact` targets, and the final CTA.
3. Add pure utility tests for vector normalization and neutral/positive/negative 8-bit displacement channel encoding.
4. Preserve all existing reveal-hero unit tests unchanged and run the complete Vitest suite after integration.
5. Run lint and a production build to catch React, CSS and server/client boundary errors.

## Non-Goals

- No claim of pixel-perfect Apple Liquid Glass parity.
- No continuous re-rendering of the filter during scroll or pointer movement.
- No new external dependency, remote API, authentication flow, or fake CTA destination.
