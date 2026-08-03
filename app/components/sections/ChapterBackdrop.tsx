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

    // Sentinela de linha média, não um limiar de área. `intersectionRatio`
    // é normalizado pela altura do próprio alvo, então qualquer limiar
    // (threshold) maior que zero impõe um teto de altura de seção: acima
    // dele a seção nunca alcança a razão exigida e o capítulo trava no
    // anterior. Com rootMargin encolhendo a raiz para uma faixa de 2% no
    // meio da viewport e threshold: 0, o gatilho é "o centro da viewport
    // entrou/saiu da seção" — verdadeiro uma vez por seção, qualquer que
    // seja sua altura. Também elimina a ambiguidade de várias entradas no
    // mesmo lote de callback: só uma seção pode estar dentro de uma faixa
    // de 2% por vez.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const chapter = (entry.target as HTMLElement).dataset.chapter;
          if (entry.isIntersecting && chapter) {
            layer.dataset.chapter = chapter;
          }
        }
      },
      { threshold: 0, rootMargin: "-49% 0px -49% 0px" },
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
