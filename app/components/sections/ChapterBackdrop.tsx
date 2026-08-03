"use client";

import { useEffect, useRef } from "react";

const FIRST_CHAPTER = "vigilia";

/**
 * Camada única de fundo para a página inteira. As seções ficam
 * transparentes e esta camada desenha por baixo — é o que permite a cor
 * atravessar a fronteira entre seções em vez de cortar seco.
 *
 * A interpolação é do navegador: as custom properties são registradas com
 * @property, então uma transição CSS comum sabe caminhar entre duas cores.
 * Nenhum JavaScript roda por frame; o observador só troca um atributo.
 */
export default function ChapterBackdrop(): React.JSX.Element {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof IntersectionObserver === "undefined") return;

    const sections = document.querySelectorAll<HTMLElement>("[data-chapter]");
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const chapter = (entry.target as HTMLElement).dataset.chapter;
          if (entry.isIntersecting && chapter) {
            layer.dataset.chapter = chapter;
          }
        }
      },
      { threshold: 0.4, rootMargin: "-20% 0px -20% 0px" },
    );

    sections.forEach((section) => {
      if (section !== layer) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={layerRef}
      className="chapter-backdrop"
      data-chapter={FIRST_CHAPTER}
      aria-hidden="true"
    />
  );
}
