"use client";

import { useEffect, useState } from "react";

type GsapModule = typeof import("gsap");
type ScrollTriggerModule = typeof import("gsap/ScrollTrigger");

export type GsapBundle = {
  gsap: GsapModule["gsap"];
  ScrollTrigger: ScrollTriggerModule["ScrollTrigger"];
};

/**
 * No servidor e em ambientes sem `matchMedia` a resposta é `true`: sem
 * certeza do contrário, a página fica parada. Movimento é o caso especial,
 * não o padrão.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  if (typeof window.matchMedia !== "function") return true;

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Carrega GSAP e ScrollTrigger sob demanda, só no cliente e só quando há
 * permissão para animar. Devolve `null` enquanto não carregou — todo
 * consumidor precisa renderizar o estado final nesse caso, nunca um estado
 * vazio, senão o conteúdo fica preso atrás de um `import()`.
 */
export function useGsap(): GsapBundle | null {
  const [bundle, setBundle] = useState<GsapBundle | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let cancelled = false;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollTriggerModule]) => {
        if (cancelled) return;

        const { gsap } = gsapModule;
        const { ScrollTrigger } = scrollTriggerModule;

        gsap.registerPlugin(ScrollTrigger);
        setBundle({ gsap, ScrollTrigger });
      },
    );

    return () => {
      cancelled = true;
    };
  }, []);

  return bundle;
}
