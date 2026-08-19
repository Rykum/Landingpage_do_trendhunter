"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import type { AcidSquaresProps } from "../AcidSquares";
import { canRenderWebgl2Layer } from "../motion/webgl-support";

/**
 * A paleta da marca, a mesma do cristal, dos raios e do plasma. O registro
 * vem com #5227FF / #A855F7 / #FFFFFF, que é quase isto — trocar pelos
 * tokens do projeto é o que mantém o encerramento na mesma família das
 * outras camadas em vez de introduzir um roxo à parte.
 */
const COLOR_1 = "#8959ff";
const COLOR_2 = "#b160fa";
const COLOR_3 = "#4fc8ff";

/** A seção cujo fundo esta camada é: o encerramento. */
const SECTION_SELECTOR = "#contato";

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
 * Fundo do encerramento.
 *
 * Fixa na viewport, como as outras três camadas de fundo da página. Isto não
 * é detalhe: presa à seção (`position: absolute`) ela *deslizava* para dentro
 * da tela enquanto o plasma, que é fixo, ficava parado e sumia — um
 * movimento contra uma dissolução, que é o que fazia a passagem parecer
 * errada por mais suave que fosse o degradê. Fixa, as duas camadas ocupam o
 * mesmo espaço e a troca vira um cruzamento simples, igual ao que já
 * acontece entre os raios e o plasma.
 *
 * Por ser fixa, não existe mais fronteira desenhada para disfarçar: não há
 * máscara nem orla, porque não há linha nenhuma atravessando a página.
 */
export default function AcidSquaresBackdrop(): React.JSX.Element {
  const [Squares, setSquares] =
    useState<ComponentType<AcidSquaresProps> | null>(null);
  const [visible, setVisible] = useState(false);
  const [rendering, setRendering] = useState(false);
  const tabHidden = useSyncExternalStore(
    subscribeToTabVisibility,
    readTabHidden,
    readServerTabHidden,
  );

  useEffect(() => {
    if (!canRenderWebgl2Layer()) return;

    let disposed = false;
    void import("../AcidSquares").then((module) => {
      if (!disposed) setSquares(() => module.default);
    });

    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const section = document.querySelector(SECTION_SELECTOR);
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setVisible(entry.isIntersecting);
          // Desenhar começa junto com o fade de entrada. Parar espera o fade
          // de saída terminar (ver onTransitionEnd), senão a textura congela
          // à vista.
          if (entry.isIntersecting) setRendering(true);
        }
      },
      { threshold: 0 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="acid-backdrop"
      data-visible={visible ? "true" : "false"}
      data-testid="acid-squares-backdrop"
      aria-hidden="true"
      onTransitionEnd={(event) => {
        if (event.propertyName === "opacity" && !visible) setRendering(false);
      }}
    >
      {Squares && rendering && !tabHidden ? (
        <Squares
          color1={COLOR_1}
          color2={COLOR_2}
          color3={COLOR_3}
          // Fundo, não peça central: o traçado mais curto é o que separa
          // "textura" de "desenho a ser lido", e custa menos por pixel.
          detail="low"
          speed={0.5}
          opacity={1}
          // A camada é pointer-events:none — o listener nunca dispararia.
          mouseInteraction={false}
          grain
        />
      ) : null}
    </div>
  );
}
