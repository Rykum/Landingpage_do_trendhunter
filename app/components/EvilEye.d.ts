// Tipos manuais para o componente do registro @react-bits, distribuído em
// JSX sem tipos próprios — mesmo arranjo do Lightfall e do OrbitImages.
// `paused`, `dpr` e `trackWindow` não vêm do registro: foram acrescentados
// aqui (ver EvilEye.jsx) para o olho não manter um rAF de WebGL vivo fora da
// tela e para ele enxergar o cursor além da própria caixa.

export interface EvilEyeProps {
  /** Cor do olho, em hexadecimal de 6 dígitos — o `hexToVec3` não aceita a forma curta. */
  eyeColor?: string;
  intensity?: number;
  pupilSize?: number;
  irisWidth?: number;
  glowIntensity?: number;
  scale?: number;
  noiseScale?: number;
  /** 0 desliga o rastreio do cursor pela pupila. */
  pupilFollow?: number;
  flameSpeed?: number;
  /** Somado ao resultado do shader. Preto deixa o fundo do quad em preto puro. */
  backgroundColor?: string;
  /** Congela o desenho sem derrubar o contexto WebGL. */
  paused?: boolean;
  /** Teto de densidade de pixel; sem valor, usa o do dispositivo. */
  dpr?: number;
  /**
   * Escuta o cursor na janela inteira em vez de só dentro da caixa do olho.
   * As coordenadas continuam relativas à caixa, saturadas em ±1.
   */
  trackWindow?: boolean;
}

declare const EvilEye: (props: EvilEyeProps) => React.JSX.Element;

export default EvilEye;
