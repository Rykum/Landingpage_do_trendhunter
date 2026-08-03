// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios. Mesma situação de OrbitImages.d.ts: `allowJs` faz
// o TypeScript inferir um tipo a partir de Lightfall.jsx (ver os defaults em
// Lightfall.jsx:169-190) — este arquivo declara o mesmo formato
// explicitamente, para que os consumidores parem de depender da inferência
// estrutural do JS.
import type { CSSProperties } from "react";

export interface LightfallProps {
  className?: string;
  /** Teto de resolução do canvas. Ausente, usa `devicePixelRatio` cru. */
  dpr?: number;
  /** Pula o `render` mantendo o rAF; não descarta o contexto. */
  paused?: boolean;
  /** Até 8 cores; acima disso o shader ignora o excedente. */
  colors?: string[];
  backgroundColor?: string;
  speed?: number;
  /** Grampeado em 1..16 pelo próprio componente. */
  streakCount?: number;
  streakWidth?: number;
  streakLength?: number;
  glow?: number;
  density?: number;
  twinkle?: number;
  zoom?: number;
  backgroundGlow?: number;
  opacity?: number;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  mouseRadius?: number;
  mouseDampening?: number;
  mixBlendMode?: CSSProperties["mixBlendMode"];
}

declare const Lightfall: (props: LightfallProps) => React.JSX.Element;

export default Lightfall;
