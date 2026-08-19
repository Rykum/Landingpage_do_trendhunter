// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios — mesmo arranjo do Lightfall, OrbitImages, EvilEye,
// Plasma e AcidSquares.

import type { CSSProperties } from "react";

export interface RippleDistortionProps {
  /** Uma imagem só: o componente não tem segunda textura nem máscara de revelação. */
  src?: string;
  /** Raio do pincel, em pixels de tela. */
  brushSize?: number;
  /** Amplitude da distorção. É o principal botão de "mais suave". */
  strength?: number;
  swirl?: number;
  /** Número de anéis por onda. */
  rings?: number;
  spread?: number;
  /** Quanto mais alto, mais rápido cada onda morre. */
  fade?: number;
  /** Distância mínima do ponteiro entre duas ondas novas. */
  spacing?: number;
  /** Separação por canal de cor, a aberração cromática do efeito. */
  dispersion?: number;
  glint?: number;
  tint?: string;
  tintAmount?: number;
  grayscale?: boolean;
  highlightColor?: string;
  trigger?: "hover" | "click" | "auto";
  clickStrength?: number;
  /** Fração da resolução em que o shader roda: low 0.4, medium 0.7, high 1. */
  quality?: "low" | "medium" | "high";
  enabled?: boolean;
  className?: string;
  style?: CSSProperties;

  /*
   * As quatro abaixo não vêm do registro: foram acrescentadas para a hero
   * (ver os uniformes uReveal/uCursor/uRadius em RippleDistortion.jsx).
   * Sem `revealSrc` nenhuma delas tem efeito e o componente se comporta
   * como o original, de imagem única.
   */

  /** Segunda imagem, revelada sob o cursor dentro de um disco. */
  revealSrc?: string;
  /** Raio do disco, em pixels de tela. */
  revealRadius?: number;
  /** Largura da borda esfumada do disco. */
  revealFeather?: number;
  /** Chamado quando há pixel para mostrar — as texturas terminaram de carregar. */
  onReady?: () => void;
}

declare const RippleDistortion: (
  props: RippleDistortionProps,
) => React.JSX.Element;

export default RippleDistortion;
