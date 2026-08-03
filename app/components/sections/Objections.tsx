"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { OBJECTIONS } from "../site-content";

/**
 * Objeções como página editorial, não como acordeão: a pergunta em tipo
 * grande à esquerda e a resposta calma à direita. Esconder a resposta atrás
 * de um clique só adiciona atrito onde o objetivo é remover atrito.
 */
export default function Objections(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  const items = OBJECTIONS.pricing
    ? [...OBJECTIONS.items, OBJECTIONS.pricing]
    : OBJECTIONS.items;

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;
    const context = gsap.context(() => {
      gsap.from(".objections__pair", {
        opacity: 0,
        y: 24,
        duration: 0.5,
        stagger: 0.12,
        scrollTrigger: { trigger: root, start: "top 75%" },
      });
    }, root);

    return () => {
      context.revert();
      ScrollTrigger.refresh();
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="duvidas"
      className="section objections"
      data-testid="section-duvidas"
      data-chapter="duvidas"
      aria-labelledby="duvidas-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{OBJECTIONS.eyebrow}</p>
        <h2 id="duvidas-titulo" className="section__title">
          {OBJECTIONS.title}
        </h2>
      </header>

      <dl className="objections__list">
        {items.map((item) => (
          <div key={item.question} className="objections__pair">
            <dt className="objections__question">{item.question}</dt>
            <dd className="objections__answer">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
