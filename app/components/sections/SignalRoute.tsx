"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { HOW } from "../site-content";

/**
 * Entrada → processamento → resultado. A linha que liga as estações é a
 * mesma propagação da onda da hero, achatada em percurso. Sem pin: a
 * explicação não pode ficar atrás de um efeito.
 */
export default function SignalRoute(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      const fill = {
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top 70%",
          end: "bottom 70%",
          scrub: 0.4,
        },
      } as const;

      // A trilha é horizontal no desktop e vertical no mobile, então o
      // preenchimento troca de eixo junto com o layout.
      media.add("(min-width: 861px)", () => {
        gsap.from(".signal-route__line-fill", { scaleX: 0, ...fill });
      });

      media.add("(max-width: 860px)", () => {
        gsap.from(".signal-route__line-fill", { scaleY: 0, ...fill });
      });

      gsap.from(".signal-route__step", {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.18,
        scrollTrigger: { trigger: root, start: "top 72%" },
      });
    }, root);

    root.dataset.motion = "animated";

    return () => {
      context.revert();
      ScrollTrigger.refresh();
      root.dataset.motion = "static";
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="como"
      className="section signal-route"
      data-testid="landing-section-como"
      data-motion="static"
      aria-labelledby="como-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{HOW.eyebrow}</p>
        <h2 id="como-titulo" className="section__title">
          {HOW.title}
        </h2>
      </header>

      <div className="signal-route__field">
        <div className="signal-route__line" aria-hidden="true">
          <span className="signal-route__line-fill" />
        </div>

        <ol className="signal-route__track">
          {HOW.steps.map((step) => (
            <li key={step.number} className="signal-route__step">
              <span className="signal-route__numeral" aria-hidden="true">
                {step.number}
              </span>
              <span className="signal-route__node" aria-hidden="true" />
              <h3 className="signal-route__step-title">{step.title}</h3>
              <p className="section__body">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
