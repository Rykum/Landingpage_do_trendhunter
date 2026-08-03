"use client";

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { easeTo, relativePoint, type RevealPoint } from "./hero-motion";
import GlassSurface from "./GlassSurface";
import HeroRippleCanvas, { isWebglAvailable } from "./HeroRippleCanvas";
import { CONTACT, HERO } from "./site-content";

type RevealStyle = CSSProperties & {
  "--reveal-x": string;
  "--reveal-y": string;
  "--reveal-radius": string;
};

const OPEN_RADIUS = 180;
const TOUCH_VISIBLE_MS = 720;
const SETTLE_EPSILON = 0.1;
const REVEAL_FEATHER = 54;

// Detecção client-only via useSyncExternalStore. Um useEffect com
// setState no corpo violaria react-hooks/set-state-in-effect, e o
// snapshot de servidor `false` evita divergência de hidratação.
const subscribeToNothing = () => () => {};
const readCanvasSupport = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  isWebglAvailable();
const readServerCanvasSupport = () => false;

export default function CircularRevealHero() {
  const heroRef = useRef<HTMLElement>(null);
  const targetPoint = useRef<RevealPoint>({ x: 0, y: 0 });
  const currentPoint = useRef<RevealPoint>({ x: 0, y: 0 });
  const targetRadius = useRef(0);
  const currentRadius = useRef(0);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationFrame = useRef<number | null>(null);
  const renderFrame = useRef<(() => void) | null>(null);
  const useCanvas = useSyncExternalStore(
    subscribeToNothing,
    readCanvasSupport,
    readServerCanvasSupport,
  );
  const [canvasReady, setCanvasReady] = useState(false);

  const scheduleFrame = () => {
    if (animationFrame.current !== null) return;

    animationFrame.current = requestAnimationFrame(() => {
      animationFrame.current = null;
      renderFrame.current?.();
    });
  };

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const positionEase = reduceMotion ? 1 : 0.16;
    const radiusEase = reduceMotion ? 1 : 0.13;

    const settle = (current: number, target: number, amount: number) => {
      const next = easeTo(current, target, amount);
      return Math.abs(target - next) < SETTLE_EPSILON ? target : next;
    };

    renderFrame.current = () => {
      currentPoint.current = {
        x: settle(currentPoint.current.x, targetPoint.current.x, positionEase),
        y: settle(currentPoint.current.y, targetPoint.current.y, positionEase),
      };
      currentRadius.current = settle(
        currentRadius.current,
        targetRadius.current,
        radiusEase,
      );

      hero.style.setProperty("--reveal-x", `${currentPoint.current.x}px`);
      hero.style.setProperty("--reveal-y", `${currentPoint.current.y}px`);
      hero.style.setProperty(
        "--reveal-radius",
        `${currentRadius.current}px`,
      );

      if (
        currentPoint.current.x !== targetPoint.current.x ||
        currentPoint.current.y !== targetPoint.current.y ||
        currentRadius.current !== targetRadius.current
      ) {
        scheduleFrame();
      }
    };

    return () => {
      renderFrame.current = null;
      if (animationFrame.current !== null) {
        cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
    };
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

  const clearTouchTimer = () => {
    if (!touchTimer.current) return;
    clearTimeout(touchTimer.current);
    touchTimer.current = null;
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    clearTouchTimer();
    updatePoint(event);
    currentPoint.current = targetPoint.current;
    targetRadius.current = OPEN_RADIUS;
    scheduleFrame();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    updatePoint(event);
    scheduleFrame();
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    targetRadius.current = 0;
    scheduleFrame();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") return;
    updatePoint(event);
    currentPoint.current = targetPoint.current;
    targetRadius.current = OPEN_RADIUS;
    clearTouchTimer();
    touchTimer.current = setTimeout(() => {
      targetRadius.current = 0;
      touchTimer.current = null;
      scheduleFrame();
    }, TOUCH_VISIBLE_MS);
    scheduleFrame();
  };

  const initialStyle: RevealStyle = {
    "--reveal-x": "50%",
    "--reveal-y": "50%",
    "--reveal-radius": "0px",
  };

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
        // Mesma razão da cápsula do navbar: o componente escreve width/height
        // inline, então a medida do painel mora aqui e não no CSS.
        width="min(90vw, 44rem)"
        height="auto"
        borderRadius={36}
        backgroundOpacity={0.06}
        saturation={1.3}
        displace={0.8}
        // Os offsets por canal são a aberração cromática do registro. O painel
        // é a maior superfície de vidro da página; é onde ela se vê.
        redOffset={0}
        greenOffset={12}
        blueOffset={24}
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
}
