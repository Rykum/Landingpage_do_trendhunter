"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
// Tipado por app/components/OrbitImages.d.ts — ver esse arquivo para a
// forma completa das props.
import type { OrbitImagesProps } from "../OrbitImages";
import CrystalScene from "./CrystalScene";

/**
 * As plataformas que a varredura acompanha, orbitando o cristal.
 *
 * Os arquivos vivem em public/marcas/ e são trocáveis sem tocar em código —
 * ver o README de lá. Dois deles são glifos genéricos, não os logos oficiais.
 */
const MARKS = [
  "/marcas/tiktok.svg",
  "/marcas/youtube.svg",
  "/marcas/instagram.svg",
  "/marcas/facebook.svg",
  "/marcas/mercadolivre.svg",
  "/marcas/shopee.svg",
] as const;

const subscribeToMotionPreference = (onChange: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const readMotionPreference = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

// No servidor assumimos movimento reduzido: a órbita nasce parada e só
// entra em movimento depois da hidratação, se o sistema permitir.
const readServerMotionPreference = () => true;

// Mesmo limiar de 1024px já usado para o cristal em webgl-support.ts (ver
// MIN_WIDTH lá) e para `.signal-watch__orbit` em sections.css. Abaixo dele a
// órbita nem monta: sem isto o componente seguiria rodando um rAF
// permanente (OrbitImages.jsx anima com `repeat: Infinity`) e baixando as
// seis imagens em telas onde a regra de CSS já esconde tudo.
const subscribeToViewport = (onChange: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const readViewport = () => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(min-width: 1024px)").matches;
};

// No servidor a órbita nasce inerte: sem matchMedia não há como saber a
// largura real, e assumir "cabe" arriscaria montar seis requisições de
// imagem e o mount do cristal numa tela onde o CSS vai escondê-los.
const readServerViewport = () => false;

export default function SourceOrbit(): React.JSX.Element | null {
  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    readMotionPreference,
    readServerMotionPreference,
  );
  const canShowOrbit = useSyncExternalStore(
    subscribeToViewport,
    readViewport,
    readServerViewport,
  );

  // O OrbitImages importa `motion` estaticamente — 130 KB que, montados no
  // topo do módulo, entravam no grafo síncrono da página inteira (esta seção
  // é a primeira depois da hero). Trazê-lo por import dinâmico, como já
  // fazem o Lightfall e o three, tira esse peso do caminho crítico sem
  // mudar a órbita: o cristal do miolo já espera o `import("three")`, que é
  // quatro vezes maior e continua sendo o gate real do que aparece aqui.
  const [Orbit, setOrbit] = useState<ComponentType<OrbitImagesProps> | null>(
    null,
  );

  useEffect(() => {
    if (!canShowOrbit) return;

    let disposed = false;
    void import("../OrbitImages").then((module) => {
      if (!disposed) setOrbit(() => module.default);
    });

    return () => {
      disposed = true;
    };
  }, [canShowOrbit]);

  if (!canShowOrbit || !Orbit) return null;

  return (
    <div className="signal-watch__orbit" aria-hidden="true">
      <Orbit
        images={[...MARKS]}
        altPrefix="Plataforma monitorada"
        shape="circle"
        radius={520}
        itemSize={108}
        rotation={-6}
        duration={54}
        responsive
        paused={reduceMotion}
        centerContent={
          <div className="crystal-halo">
            {/*
              Duas auréolas com períodos primos entre si (7s e 11s): a soma
              só se repete a cada 77s, então o olho lê cintilação em vez de
              pulso. Ficam atrás do cristal, dentro do miolo da órbita.
            */}
            <span className="crystal-halo__glow" />
            <span className="crystal-halo__glow crystal-halo__glow--inner" />
            <CrystalScene />
          </div>
        }
      />
    </div>
  );
}

