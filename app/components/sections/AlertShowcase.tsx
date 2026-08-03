"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { ALERT } from "../site-content";
import AlertCard from "./AlertCard";

/** Abaixo desta largura não há pin: a tela não tem altura sobrando. */
const PIN_BREAKPOINT = "(min-width: 1024px)";

/**
 * Demonstração principal. Três estágios — critério, varredura, alerta —
 * atravessados por um pin único. É o único pin da página: mais de um vira
 * sequestro de rolagem.
 */
export default function AlertShowcase(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;

    // Antes do contexto: é este atributo que recua os estágios 2 e 3 no CSS.
    // Se o GSAP ler antes, grava opacidade 1 como início e nada acende.
    root.dataset.motion = "animated";

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add(PIN_BREAKPOINT, () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
          },
        });

        // Estágio a estágio: o ativo acende (opacidade plena), os outros
        // recuam (opacidade 0.3). Só opacidade — nada define um `x` inicial
        // não-zero em CSS para `.alert-showcase__stage`, então um tween de
        // `x` aqui seria um no-op (início e fim ambos 0); foi removido para
        // não sugerir um deslocamento horizontal que nunca acontece.
        ALERT.stages.forEach((_, index) => {
          timeline.to(
            `.alert-showcase__stage[data-index="${index}"]`,
            { opacity: 1, duration: 1 },
            index,
          );
          if (index > 0) {
            timeline.to(
              `.alert-showcase__stage[data-index="${index - 1}"]`,
              { opacity: 0.3, duration: 1 },
              index,
            );
          }
        });

        // O alerta se monta linha por linha no último estágio.
        timeline.from(
          ".alert-card__row",
          { opacity: 0, y: 18, duration: 0.6, stagger: 0.15 },
          ALERT.stages.length - 1,
        );
      });

      // Sem pin: os estágios só revelam ao entrar na viewport.
      media.add("(max-width: 1023px)", () => {
        gsap.from(".alert-showcase__stage", {
          opacity: 0,
          y: 24,
          duration: 0.5,
          stagger: 0.12,
          scrollTrigger: { trigger: root, start: "top 75%" },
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
      id="alerta"
      className="section alert-showcase"
      data-testid="section-alerta"
      data-motion="static"
      data-chapter="alerta"
      aria-labelledby="alerta-titulo"
    >
      <div className="alert-showcase__inner">
        <div className="alert-showcase__narrative">
          <header className="section__header">
            <p className="section__eyebrow">{ALERT.eyebrow}</p>
            <h2 id="alerta-titulo" className="section__title">
              {ALERT.title}
            </h2>
          </header>

          <ol className="alert-showcase__stages">
            {ALERT.stages.map((stage, index) => (
              <li
                key={stage.title}
                className="alert-showcase__stage"
                data-index={index}
                aria-label={`Estágio ${index + 1}: ${stage.title}`}
              >
                <p className="section__label">{stage.label}</p>
                <h3 className="alert-showcase__stage-title">{stage.title}</h3>
                <p className="section__body">{stage.body}</p>
              </li>
            ))}
          </ol>

          <ul className="alert-showcase__sources">
            {ALERT.sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        </div>

        <div className="alert-showcase__stage-right">
          <AlertCard />
        </div>
      </div>
    </section>
  );
}
