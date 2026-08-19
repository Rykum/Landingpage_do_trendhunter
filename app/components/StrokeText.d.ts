// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios — mesmo arranjo dos demais componentes do registro
// neste projeto.
//
// Atenção: este arquivo importa `gsap` e `gsap/ScrollTrigger` estaticamente,
// ao contrário do resto da página, que os traz por import dinâmico (ver
// app/components/motion/useGsap.ts). Por isso ele só pode ser alcançado por
// `import()`, e só com movimento permitido — mesmo arranjo do TextType.

import type { CSSProperties } from "react";

export interface StrokeTextProps {
  text?: string;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  drawDuration?: number;
  fillDelay?: number;
  stagger?: number;
  ease?: string;
  /** `scroll` amarra o traçado a um ScrollTrigger; `mount`, ao primeiro render. */
  trigger?: "mount" | "scroll" | "hover";
  fillMode?: "wipe" | "fade" | "none";
  fontSize?: number;
  fontWeight?: number;
  letterSpacing?: number;
  reverse?: boolean;
  className?: string;
  style?: CSSProperties;
}

declare const StrokeText: (props: StrokeTextProps) => React.JSX.Element;

export default StrokeText;
