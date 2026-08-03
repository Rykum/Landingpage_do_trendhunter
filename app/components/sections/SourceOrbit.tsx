"use client";

import { useSyncExternalStore } from "react";
// @ts-expect-error — componente do registro @react-bits, distribuído em JSX
// sem tipos. As props usadas aqui estão documentadas em OrbitImages.jsx.
import OrbitImages from "../OrbitImages";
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

export default function SourceOrbit(): React.JSX.Element {
  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    readMotionPreference,
    readServerMotionPreference,
  );

  return (
    <div className="signal-watch__orbit" aria-hidden="true">
      <OrbitImages
        images={MARKS as unknown as string[]}
        altPrefix="Plataforma monitorada"
        shape="circle"
        radius={520}
        itemSize={108}
        rotation={-6}
        duration={54}
        responsive
        paused={reduceMotion}
        centerContent={<CrystalScene />}
      />
    </div>
  );
}
