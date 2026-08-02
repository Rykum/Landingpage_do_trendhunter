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
