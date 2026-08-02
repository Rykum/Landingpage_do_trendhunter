"use client";

import { useEffect, useRef, useState } from "react";
import { createGlassMaps } from "./liquid-glass";

const FILTER_ID = "liquid-glass-navbar-filter";
const DISPLACEMENT_SCALE = 18;

function supportsRefractionBackdrop() {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("backdrop-filter", `url(#${FILTER_ID})`)
  );
}

export default function LiquidGlassNavbar(): React.JSX.Element {
  const capsuleRef = useRef<HTMLElement>(null);
  const [mapUrl, setMapUrl] = useState<string | null>(null);
  const [canRefract, setCanRefract] = useState(false);

  useEffect(() => {
    if (
      !supportsRefractionBackdrop() ||
      typeof requestAnimationFrame !== "function" ||
      typeof cancelAnimationFrame !== "function"
    ) {
      return;
    }

    setCanRefract(true);

    const capsule = capsuleRef.current;
    if (!capsule) return;

    let frame: number | null = null;
    const updateMap = () => {
      if (frame !== null) return;

      frame = requestAnimationFrame(() => {
        frame = null;
        const { width, height } = capsule.getBoundingClientRect();
        setMapUrl(createGlassMaps(width, height, { bezel: DISPLACEMENT_SCALE, radius: height / 2 }).displacement);
      });
    };

    updateMap();

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateMap);
    observer?.observe(capsule);

    return () => {
      observer?.disconnect();
      if (frame !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  const capsuleClassName = [
    "liquid-glass-navbar__capsule",
    mapUrl !== null && canRefract
      ? "liquid-glass-navbar__capsule--refracting"
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="liquid-glass-navbar">
      <nav
        ref={capsuleRef}
        aria-label="Navegação principal"
        className={capsuleClassName}
        data-testid="liquid-glass-navbar"
      >
        <a href="#top" aria-label="Voltar ao início">
          LUMEN
        </a>
        <div aria-label="Links principais">
          <a href="#vision">Visão</a>
          <a href="#features">Recursos</a>
          <a href="#experience">Experiência</a>
          <a href="#contact">Contato</a>
        </div>
        <a href="#contact">Começar agora</a>
      </nav>
      <svg aria-hidden="true" focusable="false" height="0" width="0">
        <filter id={FILTER_ID}>
          <feImage href={mapUrl ?? undefined} result="displacement-map" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="displacement-map"
            scale={DISPLACEMENT_SCALE}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </div>
  );
}
