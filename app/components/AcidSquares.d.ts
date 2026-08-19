// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios — mesmo arranjo do Lightfall, OrbitImages, EvilEye
// e Plasma. Como o Plasma, este já traz IntersectionObserver e pausa por
// visibilidade de aba de fábrica; nada precisou ser acrescentado.

export interface AcidSquaresProps {
  /** Hexadecimais de 6 dígitos: o `hexToRgb` do registro não aceita a forma curta. */
  color1?: string;
  color2?: string;
  color3?: string;
  /** Passos do traçado: 20, 32 ou 48. Menos passos, menos custo por pixel. */
  detail?: "low" | "medium" | "high";
  speed?: number;
  waveDepth?: number;
  zoom?: number;
  density?: number;
  glow?: number;
  exposure?: number;
  spread?: number;
  stepSize?: number;
  colorShift?: number;
  contrast?: number;
  brightness?: number;
  opacity?: number;
  /** Quando ligado, o componente escuta `mousemove` no próprio container. */
  mouseInteraction?: boolean;
  mouseStrength?: number;
  mouseRadius?: number;
  blur?: number;
  grain?: boolean;
  grainIntensity?: number;
  className?: string;
}

declare const AcidSquares: (props: AcidSquaresProps) => React.JSX.Element;

export default AcidSquares;
