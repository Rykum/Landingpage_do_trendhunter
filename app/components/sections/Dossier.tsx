"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { ALERT, PROOF } from "../site-content";

/**
 * Prova. A seção troca de material de propósito: nenhum vidro, nenhum
 * gradiente, nenhum brilho. Depois de sete telas de atmosfera, credibilidade
 * se comunica por contenção. Todo campo sem confirmação é null em
 * site-content e não gera marcação nenhuma aqui.
 *
 * A entrada é a única concessão: o conteúdo sobe conforme a rolagem até
 * assentar no centro da tela, e a evidência abre junto, do recorte pequeno
 * até a largura toda.
 */
export default function Dossier(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const riserRef = useRef<HTMLDivElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    const riser = riserRef.current;
    if (!bundle || !root || !riser) return;

    const { gsap, ScrollTrigger } = bundle;

    const context = gsap.context(() => {
      // `scrub` em vez de disparo único: o pedido é que o conteúdo *venha
      // subindo*, ou seja, que o movimento seja a própria rolagem. O fim da
      // trilha é o ponto em que a seção está centrada na tela — daí
      // `end: "center center"`, e não uma distância arbitrária.
      gsap.from(riser, {
        yPercent: 18,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "center center",
          scrub: 0.6,
        },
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
      id="prova"
      className="section dossier"
      data-testid="section-prova"
      data-chapter="dossie"
      aria-labelledby="prova-titulo"
    >
      <div ref={riserRef} className="dossier__riser">
        <header className="section__header">
          <p className="section__eyebrow">{PROOF.eyebrow}</p>
          <h2 id="prova-titulo" className="section__title">
            {PROOF.title}
          </h2>
        </header>

        <dl className="dossier__ledger">
          {PROOF.entries.map((entry) => (
            <div key={entry.label} className="dossier__row">
              <dt className="section__label">{entry.label}</dt>
              <dd>{entry.value}</dd>
            </div>
          ))}

          {PROOF.client ? (
            <div className="dossier__row">
              <dt className="section__label">{PROOF.client.label}</dt>
              <dd>
                <a
                  href={PROOF.client.href}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {PROOF.client.name}
                </a>
              </dd>
            </div>
          ) : null}

          {PROOF.clientCount ? (
            <div className="dossier__row dossier__count">
              <dt className="section__label">Clientes ativos</dt>
              <dd>{PROOF.clientCount}</dd>
            </div>
          ) : null}

          <div className="dossier__row">
            <dt className="section__label">Evidência</dt>
            <dd>
              <a
                href={ALERT.sample.proofHref}
                target="_blank"
                rel="noreferrer noopener"
              >
                {ALERT.sample.proofLabel}
              </a>
            </dd>
          </div>
        </dl>

        {PROOF.testimonial ? (
          <blockquote className="dossier__testimonial">
            <p>{PROOF.testimonial.quote}</p>
            <footer>{PROOF.testimonial.name}</footer>
          </blockquote>
        ) : null}
      </div>
    </section>
  );
}
