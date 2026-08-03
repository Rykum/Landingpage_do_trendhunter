// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios. `allowJs` faz o TypeScript inferir um tipo real a
// partir de OrbitImages.jsx (ver os defaults em OrbitImages.jsx:98-124) —
// este arquivo só declara esse mesmo formato explicitamente, para que os
// consumidores parem de depender da inferência estrutural do JS.
import type { ReactNode } from "react";

export interface OrbitImagesProps {
  images?: string[];
  altPrefix?: string;
  shape?:
    | "ellipse"
    | "circle"
    | "square"
    | "rectangle"
    | "triangle"
    | "star"
    | "heart"
    | "infinity"
    | "wave"
    | "custom";
  customPath?: string;
  baseWidth?: number;
  radiusX?: number;
  radiusY?: number;
  radius?: number;
  starPoints?: number;
  starInnerRatio?: number;
  rotation?: number;
  duration?: number;
  itemSize?: number;
  direction?: "normal" | "reverse";
  fill?: boolean;
  width?: number | string;
  height?: number | string;
  className?: string;
  showPath?: boolean;
  pathColor?: string;
  pathWidth?: number;
  easing?: string;
  paused?: boolean;
  centerContent?: ReactNode;
  responsive?: boolean;
}

declare const OrbitImages: (props: OrbitImagesProps) => React.JSX.Element;

export default OrbitImages;
