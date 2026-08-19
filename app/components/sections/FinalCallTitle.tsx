"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import type { StrokeTextProps } from "../StrokeText";
import { FINAL_CTA } from "../site-content";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const subscribeToMotion = (onChange: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const readMotion = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia(REDUCED_MOTION).matches;
};

/** No servidor assumimos movimento reduzido, como no resto da página. */
const readServerMotion = () => true;

/**
 * Título do encerramento, desenhado traço a traço.
 *
 * O h2 continua sendo o h2 — é ele que o `aria-labelledby` da seção aponta,
 * e o texto real vive nele. O StrokeText desenha um SVG por cima, marcado
 * como decorativo: assim o nome acessível da seção nunca depende de quanto
 * do traçado já foi desenhado.
 */
export default function FinalCallTitle(): React.JSX.Element {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useSyncExternalStore(
    subscribeToMotion,
    readMotion,
    readServerMotion,
  );

  // O StrokeText importa gsap e ScrollTrigger estaticamente. Trazê-lo por
  // import dinâmico, e só com movimento permitido, é o que mantém a garantia
  // da página: sob movimento reduzido a aba de rede não baixa o gsap. Mesmo
  // arranjo do TextType em AlertShowcase.
  const [Stroke, setStroke] = useState<ComponentType<StrokeTextProps> | null>(
    null,
  );
  const [nearViewport, setNearViewport] = useState(false);

  /*
   * Quem decide a hora é este observador, não o `trigger="scroll"` do
   * componente. O motivo é o estado inicial dele: o traço nasce com o
   * dash inteiro deslocado e a máscara de preenchimento zerada, ou seja,
   * *invisível*. Amarrado a um ScrollTrigger, um cálculo de posição
   * desatualizado — e as alturas acima daqui mudam durante a rolagem —
   * deixaria o título em branco para sempre, que é o pior desfecho
   * possível para o texto mais importante da página.
   *
   * Montando só quando a seção se aproxima e desenhando no mount, o efeito
   * é visto na hora certa e não depende de medida nenhuma.
   */
  useEffect(() => {
    const heading = headingRef.current;
    if (!heading || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setNearViewport(true);
      },
      { rootMargin: "220px" },
    );

    observer.observe(heading);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduceMotion || !nearViewport) return;

    let disposed = false;
    void import("../StrokeText").then((module) => {
      if (!disposed) setStroke(() => module.default);
    });

    return () => {
      disposed = true;
    };
  }, [reduceMotion, nearViewport]);

  return (
    <h2 ref={headingRef} id="contato-titulo" className="final-call__title">
      {Stroke ? (
        <>
          <span className="visually-hidden">{FINAL_CTA.title}</span>
          <span className="final-call__stroke" aria-hidden="true">
            <Stroke
              text={FINAL_CTA.title}
              // Traçado no roxo da marca, preenchimento no branco do texto:
              // o mesmo par que o resto da página usa para título sobre
              // fundo escuro.
              strokeColor="#b160fa"
              fillColor="#f7f5ff"
              strokeWidth={1.2}
              // `mount`, não `scroll`: quem faz o papel do gatilho de
              // rolagem é o IntersectionObserver acima, que só monta este
              // componente perto da hora. Ver o comentário lá para o porquê
              // de não deixar isso a cargo do ScrollTrigger.
              trigger="mount"
              fillMode="wipe"
              drawDuration={1.8}
              fillDelay={0.35}
              stagger={0.04}
              fontSize={96}
              fontWeight={700}
              letterSpacing={-4}
            />
          </span>
        </>
      ) : (
        FINAL_CTA.title
      )}
    </h2>
  );
}
