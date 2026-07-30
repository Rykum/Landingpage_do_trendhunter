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
