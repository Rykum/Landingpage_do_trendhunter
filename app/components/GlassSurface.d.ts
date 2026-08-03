// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios. Mesma situação de OrbitImages.d.ts e
// Lightfall.d.ts. Os defaults estão em GlassSurface.jsx:5-25.
import type { CSSProperties, ReactNode } from "react";

export interface GlassSurfaceProps {
  children?: ReactNode;
  /** Número vira px; string passa direto (ex.: "100%"). */
  width?: number | string;
  height?: number | string;
  /** Em px. Vai para o `border-radius` e para o mapa de deslocamento. */
  borderRadius?: number;
  /** Fração da menor dimensão, não px: 0.07 é ~7%. */
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  /** Desfoque do retângulo interno do mapa — não é o desfoque do vidro. */
  blur?: number;
  /** `stdDeviation` do feGaussianBlur final. */
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  /** Negativo puxa para dentro. O default do registro é -180. */
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: "R" | "G" | "B" | "A";
  yChannel?: "R" | "G" | "B" | "A";
  mixBlendMode?: CSSProperties["mixBlendMode"];
  className?: string;
  style?: CSSProperties;
}

declare const GlassSurface: (props: GlassSurfaceProps) => React.JSX.Element;

export default GlassSurface;
