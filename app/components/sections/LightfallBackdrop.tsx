"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import type { LightfallProps } from "../Lightfall";
import { canRenderLightfall } from "../motion/webgl-support";

/** Retina só queima preenchimento num fundo que já vive a 40% de opacidade. */
const MAX_DPR = 1.5;

/**
 * Os três tokens da marca, os mesmos do ambiente do cristal e dos brilhos de
 * capítulo. Constante de módulo por obrigação, não por estilo: o array de
 * dependências do useEffect em Lightfall.jsx inclui `colors`, então um
 * literal inline recriaria o contexto WebGL a cada render.
 */
const COLORS = ["#8959ff", "#ff2f9c", "#4fc8ff"];

/** A hero é lida de fora, nunca tocada. */
const HERO_SELECTOR = ".reveal-hero";

const subscribeToTabVisibility = (onChange: () => void) => {
  if (typeof document === "undefined") return () => {};

  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};

const readTabHidden = () =>
  typeof document !== "undefined" && document.visibilityState === "hidden";

/** No servidor não há aba que possa estar oculta. */
const readServerTabHidden = () => false;

/**
 * Camada de raios de luz para a página abaixo da hero.
 *
 * Fica acima do gradiente de capítulos e abaixo de todo o conteúdo. Não
 * varia por capítulo: entra uma vez, quando a hero sai da viewport, e mantém
 * o mesmo peso até o rodapé.
 *
 * O shader entra por import dinâmico e só depois das portas de capacidade;
 * em qualquer recusa a página segue com o gradiente de capítulos sozinho,
 * que é o fundo real — os raios são decoração e nunca carregam informação.
 */
export default function LightfallBackdrop(): React.JSX.Element {
  const [Lightfall, setLightfall] =
    useState<ComponentType<LightfallProps> | null>(null);
  const [visible, setVisible] = useState(false);
  const [rendering, setRendering] = useState(false);
  const tabHidden = useSyncExternalStore(
    subscribeToTabVisibility,
    readTabHidden,
    readServerTabHidden,
  );

  useEffect(() => {
    if (!canRenderLightfall()) return;

    let disposed = false;
    // O shader monta antes de aparecer, e nasce pausado. Compilar o programa
    // e criar o contexto custa um engasgo de uma vez só; pagá-lo aqui, com a
    // hero ainda na tela, é o que faz o fade de entrada nascer liso.
    void import("../Lightfall").then((module) => {
      if (!disposed) setLightfall(() => module.default);
    });

    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const hero = document.querySelector(HERO_SELECTOR);
    if (!hero) return;

    // threshold: 0 sobre a hero inteira. O gatilho é "a hero saiu por
    // completo da viewport", que é exatamente a fronteira pedida — e não
    // depende da altura dela, ao contrário de qualquer limiar de área.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const heroGone = !entry.isIntersecting;
          setVisible(heroGone);
          // Desenhar começa junto com o fade de entrada. Parar é o caminho
          // assimétrico: espera o fade de saída terminar (ver
          // onTransitionEnd), senão os raios congelam à vista.
          if (heroGone) setRendering(true);
        }
      },
      { threshold: 0 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const dpr =
    typeof window === "undefined"
      ? 1
      : Math.min(window.devicePixelRatio || 1, MAX_DPR);

  return (
    <div
      className="lightfall-backdrop"
      data-visible={visible ? "true" : "false"}
      aria-hidden="true"
      onTransitionEnd={(event) => {
        if (event.propertyName === "opacity" && !visible) setRendering(false);
      }}
    >
      {Lightfall ? (
        <Lightfall
          dpr={dpr}
          paused={!rendering || tabHidden}
          colors={COLORS}
          // O brilho de fundo do shader é azul e cobriria as cores de
          // capítulo sob `screen`. Aqui só os raios somam.
          backgroundGlow={0}
          streakCount={3}
          speed={0.35}
          glow={0.9}
          // A opacidade final é do CSS, no compositor. No shader ela custaria
          // um frame inteiro para o mesmo resultado.
          opacity={1}
          // A camada é pointer-events:none — o listener nunca dispararia.
          mouseInteraction={false}
        />
      ) : null}
    </div>
  );
}
