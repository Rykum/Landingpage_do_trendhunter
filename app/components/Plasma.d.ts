// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios — mesmo arranjo do Lightfall, do OrbitImages e do
// EvilEye. Aqui, ao contrário daqueles, nada precisou ser acrescentado: o
// componente já traz IntersectionObserver, visibilitychange e tetos de
// custo (`targetFps`, `maxDpr`, `renderScale`) de fábrica.

export interface PlasmaProps {
  /** Hexadecimal de 6 dígitos; a forma curta não casa com o `hexToRgb` do registro. */
  color?: string;
  speed?: number;
  direction?: "forward" | "reverse" | "pingpong";
  scale?: number;
  opacity?: number;
  /** O plasma escuta `mousemove` no próprio container quando ligado. */
  mouseInteractive?: boolean;
  /** Fração da resolução em que o shader roda, antes de subir para a tela. */
  renderScale?: number;
  maxDpr?: number;
  targetFps?: number;
  /** Passos do laço do shader. Menos passos, menos custo por pixel. */
  iterations?: number;
}

declare const Plasma: (props: PlasmaProps) => React.JSX.Element;

export default Plasma;
