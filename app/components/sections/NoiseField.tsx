"use client";

import { useEffect, useRef } from "react";
import { scatterOffset } from "../motion/scroll-motion";
import { useGsap } from "../motion/useGsap";
import { PROBLEM } from "../site-content";

const SCATTER_SEED = 17;

/**
 * O problema como experiência: quatro estilhaços de ruído que o scroll
 * organiza em coluna. Cada estilhaço carrega a dor de hoje e o ganho
 * correspondente — o pareamento é 1:1 e vive em site-content.
 */
export default function NoiseField(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;

    // Precisa vir ANTES do contexto: é este atributo que aplica a dispersão
    // no CSS. Se o GSAP ler os elementos antes, grava zero como início e a
    // convergência não sai do lugar.
    root.dataset.motion = "animated";

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      // Abaixo de 860px a dispersão vira revelação escalonada simples: em
      // tela estreita o movimento lateral só empurraria o texto para fora.
      media.add("(min-width: 860px)", () => {
        gsap.to(".noise-field__shard", {
          x: 0,
          y: 0,
          rotate: 0,
          opacity: 1,
          ease: "none",
          stagger: 0.12,
          scrollTrigger: {
            trigger: root,
            start: "top 75%",
            end: "bottom 65%",
            scrub: 0.6,
          },
        });
      });

      media.add("(max-width: 859px)", () => {
        gsap.to(".noise-field__shard", {
          x: 0,
          y: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.5,
          ease: "power2.out",
          stagger: 0.08,
          scrollTrigger: { trigger: root, start: "top 80%" },
        });
      });
    }, root);

    return () => {
      context.revert();
      ScrollTrigger.refresh();
      root.dataset.motion = "static";
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="problema"
      className="section noise-field"
      data-testid="landing-section-problema"
      data-motion="static"
      data-chapter="ruido"
      aria-labelledby="problema-titulo"
    >
      <header className="noise-field__header">
        <p className="section__eyebrow">{PROBLEM.eyebrow}</p>
        <h2 id="problema-titulo" className="section__title">
          {PROBLEM.title}
        </h2>
      </header>

      <ul className="noise-field__list">
        {PROBLEM.before.items.map((pain, index) => {
          const offset = scatterOffset(SCATTER_SEED, index);

          return (
            <li
              key={pain}
              className="noise-field__shard"
              style={
                {
                  "--shard-x": `${offset.x}%`,
                  "--shard-y": `${offset.y}%`,
                  "--shard-rotate": `${offset.rotate}deg`,
                } as React.CSSProperties
              }
            >
              <p className="noise-field__pain">
                <span className="noise-field__tag noise-field__tag--before">
                  {PROBLEM.before.title}
                </span>
                {pain}
              </p>
              <p className="noise-field__gain">
                <span className="noise-field__tag noise-field__tag--after">
                  {PROBLEM.after.title}
                </span>
                {PROBLEM.after.items[index]}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
