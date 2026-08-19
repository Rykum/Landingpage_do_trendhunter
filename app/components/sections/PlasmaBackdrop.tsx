"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import type { PlasmaProps } from "../Plasma";
import { canRenderWebgl2Layer } from "../motion/webgl-support";

/** A cor do plasma, pedida pelo dono do projeto. */
const PLASMA_COLOR = "#b160fa";

/**
 * Onde o plasma começa: a seção dos pilares. É o mesmo elemento que o navbar
 * usa como âncora de "recursos".
 */
const BOUNDARY_SELECTOR = "#recursos";

/**
 * E onde ele termina. O encerramento tem fundo próprio (os quadrados
 * ácidos, presos à seção), então o plasma sai de cena ao chegar lá — se
 * continuasse, estaria desenhando um shader de tela cheia atrás de uma
 * camada opaca, pagando o custo sem aparecer.
 */
const END_SELECTOR = "#contato";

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
 * Camada de plasma para a página abaixo da seção dos pilares.
 *
 * Mesma arquitetura do LightfallBackdrop, e pelos mesmos motivos: posição
 * fixa, atrás de todo o conteúdo, montada antes de aparecer e revelada por
 * opacidade — o custo de compilar o shader é pago uma vez, com a seção
 * ainda fora da tela, para a entrada não engasgar.
 *
 * A diferença está na fronteira. Os raios ligam quando a hero sai da tela, o
 * que basta testar por `isIntersecting` porque a hero é o topo do documento.
 * Aqui a seção dos pilares fica no meio: antes de chegar nela ela também não
 * intersecta, só que por baixo. Por isso o gatilho olha o lado — `top < 0`
 * quer dizer que ela subiu, não que ainda está por vir.
 */
export default function PlasmaBackdrop(): React.JSX.Element {
  const [Plasma, setPlasma] = useState<ComponentType<PlasmaProps> | null>(null);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [rendering, setRendering] = useState(false);

  const visible = started && !ended;
  const tabHidden = useSyncExternalStore(
    subscribeToTabVisibility,
    readTabHidden,
    readServerTabHidden,
  );

  useEffect(() => {
    if (!canRenderWebgl2Layer()) return;

    let disposed = false;
    void import("../Plasma").then((module) => {
      if (!disposed) setPlasma(() => module.default);
    });

    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const boundary = document.querySelector(BOUNDARY_SELECTOR);
    if (!boundary) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Passou quando não intersecta E está acima da viewport. Sem a
          // segunda metade a camada acenderia já no topo da página, com a
          // seção ainda lá embaixo por chegar.
          const scrolledPast =
            !entry.isIntersecting && entry.boundingClientRect.top < 0;
          setStarted(scrolledPast);
          // Desenhar começa junto com o fade de entrada. Parar espera o fade
          // de saída terminar (ver onTransitionEnd), senão o plasma congela
          // à vista.
          if (scrolledPast) setRendering(true);
        }
      },
      { threshold: 0 },
    );

    observer.observe(boundary);
    return () => observer.disconnect();
  }, []);

  // A ponta de baixo. Basta `isIntersecting` aqui, sem olhar o lado: o
  // encerramento é a última seção, então "está na tela" já quer dizer que se
  // chegou nela.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const end = document.querySelector(END_SELECTOR);
    if (!end) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setEnded(entry.isIntersecting);
      },
      { threshold: 0 },
    );

    observer.observe(end);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="plasma-backdrop"
      data-visible={visible ? "true" : "false"}
      data-testid="plasma-backdrop"
      aria-hidden="true"
      onTransitionEnd={(event) => {
        if (event.propertyName === "opacity" && !visible) setRendering(false);
      }}
    >
      {Plasma && rendering && !tabHidden ? (
        <Plasma
          color={PLASMA_COLOR}
          // A opacidade final é do CSS, no compositor: no shader ela custaria
          // um frame inteiro para o mesmo resultado.
          opacity={1}
          speed={0.7}
          scale={1.4}
          // A camada é pointer-events:none — o listener nunca dispararia, e
          // ligá-lo só acrescentaria um mousemove por cima da página toda.
          mouseInteractive={false}
          // Fundo difuso e desfocado: metade da resolução não se vê, e é
          // metade dos fragmentos. Mesma lógica do teto de DPR do cristal.
          renderScale={0.5}
          maxDpr={1.5}
          targetFps={45}
          iterations={40}
        />
      ) : null}
    </div>
  );
}
