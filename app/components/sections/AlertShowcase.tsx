"use client";

import { useEffect, useRef } from "react";
import { useGsap } from "../motion/useGsap";
import { ALERT } from "../site-content";
import AlertCard from "./AlertCard";

/**
 * Marca de cada fonte monitorada, em `public/marcas/` (ver o README de lá).
 * `Catálogos e lojas` usa o glifo genérico de caixa (`caixa.svg`), não
 * `mercadolivre.svg` — esse é o logo (hoje placeholder) de uma plataforma
 * específica, usado na órbita de `SourceOrbit`. Se os dois apontassem para
 * o mesmo arquivo, trocar `mercadolivre.svg` pelo logo real faria a marca
 * do Mercado Livre aparecer sob o rótulo genérico "Catálogos e lojas".
 * `Sites e canais` usa um glifo próprio de transmissão, já que nenhum dos
 * dois é uma marca.
 */
const SOURCE_MARKS: Record<string, string> = {
  TikTok: "/marcas/tiktok.svg",
  Instagram: "/marcas/instagram.svg",
  YouTube: "/marcas/youtube.svg",
  "Catálogos e lojas": "/marcas/caixa.svg",
  "Sites e canais": "/marcas/canais.svg",
};

/**
 * Devolve o caminho do glifo da fonte, ou `null` para um nome desconhecido —
 * nunca a marca errada.
 */
export function sourceMarkSrc(name: string): string | null {
  return SOURCE_MARKS[name] ?? null;
}

/**
 * Demonstração principal. Três estágios — critério, varredura, alerta —
 * entram em uma única coreografia disparada uma vez, sem pin: a página não
 * tem nenhum pin.
 */
export default function AlertShowcase(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const bundle = useGsap();

  useEffect(() => {
    const root = rootRef.current;
    if (!bundle || !root) return;

    const { gsap, ScrollTrigger } = bundle;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: root, start: "top 68%", once: true },
      });

      timeline
        // 1. O cabeçalho entra por máscara, de baixo para cima.
        .from(".alert-showcase__narrative .section__eyebrow", {
          yPercent: 120,
          opacity: 0,
          duration: 0.5,
        })
        .from(
          ".alert-showcase__narrative .section__title",
          { yPercent: 60, opacity: 0, duration: 0.7 },
          "-=0.32",
        )
        // 2. Os três estágios sobem escalonados, cada um puxando o seguinte.
        .from(
          ".alert-showcase__stage",
          { y: 34, opacity: 0, duration: 0.6, stagger: 0.13 },
          "-=0.35",
        )
        // 3. As fontes brotam com um leve overshoot — é o momento em que
        //    a varredura "liga".
        .from(
          ".alert-showcase__source",
          {
            scale: 0.6,
            opacity: 0,
            duration: 0.5,
            stagger: 0.07,
            ease: "back.out(2.2)",
          },
          "-=0.3",
        )
        // 4. O cartão chega inteiro, em perspectiva, e assenta.
        .from(
          ".alert-card",
          {
            opacity: 0,
            y: 48,
            rotateX: -14,
            transformPerspective: 900,
            duration: 0.8,
          },
          "-=0.45",
        )
        // 5. E só então as linhas dele se escrevem, uma a uma.
        .from(
          ".alert-card__row",
          { opacity: 0, y: 16, duration: 0.45, stagger: 0.11 },
          "-=0.4",
        );
    }, root);

    return () => {
      context.revert();
      ScrollTrigger.refresh();
    };
  }, [bundle]);

  return (
    <section
      ref={rootRef}
      id="alerta"
      className="section alert-showcase"
      data-testid="section-alerta"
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
            {ALERT.sources.map((source) => {
              const markSrc = sourceMarkSrc(source);

              return (
                <li key={source} className="alert-showcase__source">
                  {markSrc && (
                    <span
                      className="alert-showcase__source-mark"
                      aria-hidden="true"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- SVG local estático (public/marcas/), next/image não otimiza vetor. */}
                      <img src={markSrc} alt="" />
                    </span>
                  )}
                  {source}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="alert-showcase__stage-right">
          <AlertCard />
        </div>
      </div>
    </section>
  );
}
