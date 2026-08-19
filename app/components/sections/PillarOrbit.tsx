"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import type { EvilEyeProps } from "../EvilEye";
import { prefersReducedMotion } from "../motion/useGsap";
import { canRenderLightfall } from "../motion/webgl-support";
import { PILLARS } from "../site-content";

const CYCLE_MS = 6000;

/** A cor do olho, pedida pelo dono do projeto. */
const EYE_COLOR = "#a149f7";

/**
 * Quanto o desenho ocupa da caixa. O shader divide as coordenadas por este
 * valor, então ele é o raio do olho medido em meias-alturas.
 *
 * 0.8 não é sobra de espaço, é o teto — e é o padrão do registro justamente
 * por isso. A franja do brilho recebe `noiseC.r - 0.5`, que a empurra até
 * cerca de 1.25 meia-altura no pior caso do ruído; com escala 0.8 isso cai
 * exatamente em 1.0, a borda da caixa. Qualquer valor acima corta em cima e
 * embaixo, por mais que a caixa seja alongada — a vertical não depende da
 * proporção, só da escala.
 *
 * Ou seja: aumentar o olho é aumentar a caixa (a coluna, em
 * `.pillar-orbit__field`), nunca este número.
 */
const EYE_SCALE = 0.8;

/**
 * O shader é bem mais barato que o cristal, mas continua sendo preenchimento
 * de tela cheia num quad: acima de 1.5 o retina só queima fragmentos num
 * desenho que já é todo brilho difuso. Mesmo teto do cristal e dos raios.
 */
const MAX_DPR = 1.5;

const subscribeToTabVisibility = (onChange: () => void) => {
  if (typeof document === "undefined") return () => {};

  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};

const readTabHidden = () =>
  typeof document !== "undefined" && document.visibilityState === "hidden";

/** No servidor não há aba que possa estar oculta. */
const readServerTabHidden = () => false;

/**
 * Recursos como composição orbital: uma íris à esquerda e os quatro pilares
 * à direita em degraus, ligados por linhas finas. Nada é escondido — o
 * destaque só acende a ligação correspondente, então não há tab, não há
 * acordeão e a leitura por teclado é a natural do documento.
 */
export default function PillarOrbit(): React.JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const eyeSlotRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const engagedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // O olho é decoração: entra por import dinâmico e só depois da porta de
  // capacidade, como o cristal e os raios. Em qualquer recusa — sem WebGL,
  // sob movimento reduzido — a seção segue sem ele, e a coluna da esquerda
  // fica vazia. É a mesma escolha registrada no CrystalScene: a página nunca
  // troca um efeito recusado por um substituto.
  const [Eye, setEye] = useState<ComponentType<EvilEyeProps> | null>(null);
  const [onScreen, setOnScreen] = useState(false);
  const tabHidden = useSyncExternalStore(
    subscribeToTabVisibility,
    readTabHidden,
    readServerTabHidden,
  );

  useEffect(() => {
    if (!canRenderLightfall()) return;

    let disposed = false;
    void import("../EvilEye").then((module) => {
      if (!disposed) setEye(() => module.default);
    });

    return () => {
      disposed = true;
    };
  }, []);

  // Fora da tela o shader não desenha. Sem isto ele manteria um rAF de
  // WebGL vivo pela página inteira, que é exatamente o peso que o resto do
  // site evita.
  useEffect(() => {
    const slot = eyeSlotRef.current;
    if (!slot || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => setOnScreen(entries[0]?.isIntersecting ?? false),
      { rootMargin: "120px" },
    );

    observer.observe(slot);
    return () => observer.disconnect();
  }, [Eye]);

  // `data-cycling` é mutado direto no DOM via ref, não por estado do React:
  // marcar o estado dentro do próprio efeito que o dispara é o que o lint
  // (react-hooks/set-state-in-effect) rejeita, e o mesmo padrão já é usado
  // em NoiseField para `data-motion`.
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
        <div ref={eyeSlotRef} className="pillar-orbit__iris" aria-hidden="true">
          {Eye ? (
            <Eye
              eyeColor={EYE_COLOR}
              scale={EYE_SCALE}
              paused={!onScreen || tabHidden}
              // O olho mora na coluna da esquerda, e a leitura desta seção
              // acontece na da direita: escutando só a própria caixa, como
              // faz o registro, ele nunca reagiria a quem está lendo os
              // pilares. Com a janela como alvo, ele acompanha o cursor pela
              // seção inteira.
              trackWindow
              dpr={
                typeof window === "undefined"
                  ? 1
                  : Math.min(window.devicePixelRatio || 1, MAX_DPR)
              }
              // Preto é o valor certo justamente porque o shader agora emite
              // alfa a partir do brilho (ver EvilEye.jsx): onde ele não
              // desenha, a cor é preta, o alfa vai a zero e o fundo da
              // página aparece. Qualquer outra cor aqui vira um véu opaco
              // sobre a seção inteira.
              backgroundColor="#000000"
            />
          ) : null}
        </div>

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
