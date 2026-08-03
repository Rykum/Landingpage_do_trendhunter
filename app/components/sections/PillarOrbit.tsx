"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../motion/useGsap";
import { PILLARS } from "../site-content";

const CYCLE_MS = 6000;

/**
 * Recursos como composição orbital: uma íris à esquerda e os quatro pilares
 * à direita em degraus, ligados por linhas finas. Nada é escondido — o
 * destaque só acende a ligação correspondente, então não há tab, não há
 * acordeão e a leitura por teclado é a natural do documento.
 */
export default function PillarOrbit(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const engagedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // `data-cycling` é mutado direto no DOM via ref, não por estado do React:
  // marcar o estado dentro do próprio efeito que o dispara é o que o lint
  // (react-hooks/set-state-in-effect) rejeita, e o mesmo padrão já é usado
  // em AlertShowcase para `data-motion`.
  useEffect(() => {
    const root = rootRef.current;
    if (prefersReducedMotion() || !root) return;

    root.dataset.cycling = "true";
    timerRef.current = setInterval(() => {
      if (engagedRef.current) return;
      setActive((current) => (current + 1) % PILLARS.items.length);
    }, CYCLE_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      root.dataset.cycling = "false";
    };
  }, []);

  const engage = (index: number) => {
    engagedRef.current = true;
    // Para o intervalo aqui, não só o retorno antecipado dentro dele — do
    // contrário ele continua disparando para sempre depois do engajamento,
    // só sem efeito visível.
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setActive(index);
    if (rootRef.current) rootRef.current.dataset.cycling = "false";
  };

  return (
    <section
      ref={rootRef}
      id="recursos"
      className="section pillar-orbit"
      data-testid="landing-section-recursos"
      data-cycling="false"
      data-chapter="recursos"
      aria-labelledby="recursos-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{PILLARS.eyebrow}</p>
        <h2 id="recursos-titulo" className="section__title">
          {PILLARS.title}
        </h2>
      </header>

      <div className="pillar-orbit__field">
        <svg
          className="pillar-orbit__iris"
          viewBox="0 0 200 200"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <radialGradient id="pillar-iris-core">
              <stop offset="0%" stopColor="var(--signal-hot)" />
              <stop offset="55%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <circle
            className="pillar-orbit__iris-ring"
            cx="100"
            cy="100"
            r="82"
          />
          <circle
            className="pillar-orbit__iris-ring"
            cx="100"
            cy="100"
            r="60"
          />
          {/* Estrias radiais: a textura de íris da hero, reduzida a linhas. */}
          {Array.from({ length: 36 }, (_, index) => {
            const angle = (index / 36) * Math.PI * 2;
            return (
              <line
                key={index}
                className="pillar-orbit__iris-lash"
                x1={100 + Math.cos(angle) * 34}
                y1={100 + Math.sin(angle) * 34}
                x2={100 + Math.cos(angle) * 58}
                y2={100 + Math.sin(angle) * 58}
              />
            );
          })}
          <circle
            className="pillar-orbit__iris-pupil"
            cx="100"
            cy="100"
            r="30"
            fill="url(#pillar-iris-core)"
          />
        </svg>

        <ul className="pillar-orbit__list">
          {PILLARS.items.map((pillar, index) => (
            <li
              key={pillar.title}
              className="pillar-orbit__item"
              data-active={String(index === active)}
              onMouseEnter={() => engage(index)}
            >
              <span className="pillar-orbit__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="pillar-orbit__title">{pillar.title}</h3>
              <p className="section__body">{pillar.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
