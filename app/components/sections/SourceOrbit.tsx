"use client";

import { useSyncExternalStore } from "react";
import CrystalScene from "./CrystalScene";

/**
 * As plataformas que a varredura acompanha, orbitando o cristal.
 *
 * Os arquivos vivem em public/marcas/ e são trocáveis sem tocar em código —
 * ver o README de lá. Dois deles são glifos genéricos, não os logos oficiais.
 */
const MARKS = [
  "/marcas/tiktok.svg",
  "/marcas/youtube.svg",
  "/marcas/instagram.svg",
  "/marcas/facebook.svg",
  "/marcas/mercadolivre.svg",
  "/marcas/shopee.svg",
] as const;

const subscribeToMotionPreference = (onChange: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const readMotionPreference = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

// No servidor assumimos movimento reduzido: a órbita nasce parada e só
// entra em movimento depois da hidratação, se o sistema permitir.
const readServerMotionPreference = () => true;

// Mesmo limiar de 1024px já usado para o cristal em webgl-support.ts (ver
// MIN_WIDTH lá) e para `.signal-watch__orbit` em sections.css. Abaixo dele a
// órbita nem monta: sem isto o componente seguiria animando via CSS e
// baixando as seis imagens em telas onde a regra de CSS já esconde tudo.
const subscribeToViewport = (onChange: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const readViewport = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(min-width: 1024px)").matches;
};

// No servidor a órbita nasce inerte: sem matchMedia não há como saber a
// largura real, e assumir "cabe" arriscaria montar seis requisições de
// imagem e o mount do cristal numa tela onde o CSS vai escondê-los.
const readServerViewport = () => false;

/**
 * Ângulo de cada marca ao redor do anel, em graus — distribuídas em
 * intervalos iguais de 360/6 = 60°. Consumido via `--a` inline; ver
 * `.source-orbit__mark` em sections.css para a matemática da órbita.
 */
const MARK_ANGLES = [0, 60, 120, 180, 240, 300] as const;

export default function SourceOrbit(): React.JSX.Element | null {
  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    readMotionPreference,
    readServerMotionPreference,
  );
  const canShowOrbit = useSyncExternalStore(
    subscribeToViewport,
    readViewport,
    readServerViewport,
  );

  if (!canShowOrbit) return null;

  return (
    <div className="signal-watch__orbit" aria-hidden="true">
      <div className="source-orbit">
        <div className="source-orbit__tilt">
          <div className="source-orbit__core">
            {/*
              Duas auréolas em cadências diferentes e primas entre si (7s e
              11s): a soma nunca repete o mesmo pico, então lê como cintilo
              em vez de pulso. Ficam atrás do canvas, no mesmo plano do
              cristal, para o anel continuar passando por cima e por baixo.
            */}
            <span className="source-orbit__glow" />
            <span className="source-orbit__glow source-orbit__glow--inner" />
            <CrystalScene />
          </div>
          <div
            className="source-orbit__ring"
            data-reduce-motion={reduceMotion || undefined}
          >
            {MARKS.map((src, index) => (
              <div
                key={src}
                className="source-orbit__mark"
                data-reduce-motion={reduceMotion || undefined}
                style={{ "--a": `${MARK_ANGLES[index]}deg` } as React.CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- SVG local estático posicionado via transform 3D; next/image não ajuda em vetor decorativo. */}
                <img src={src} alt="" draggable={false} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
