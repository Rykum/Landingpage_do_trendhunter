// Tipos manuais para o componente do registro @react-bits. Mesma situação de
// OrbitImages.d.ts, Lightfall.d.ts e GlassSurface.d.ts. Defaults em
// TextType.jsx:7-27.
import type { ElementType } from "react";

export interface TextTypeProps {
  /** Uma frase ou uma lista delas, digitadas em sequência. */
  text: string | string[];
  as?: ElementType;
  typingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  /** Default do registro é `true` — apaga e recomeça sem fim. */
  loop?: boolean;
  className?: string;
  showCursor?: boolean;
  hideCursorWhileTyping?: boolean;
  cursorCharacter?: string;
  cursorClassName?: string;
  cursorBlinkDuration?: number;
  textColors?: string[];
  variableSpeed?: { min: number; max: number };
  onSentenceComplete?: (sentence: string, index: number) => void;
  /** Só começa a digitar quando entra na viewport (threshold 0.1). */
  startOnVisible?: boolean;
  reverseMode?: boolean;
  "aria-hidden"?: boolean | "true" | "false";
}

declare const TextType: (props: TextTypeProps) => React.JSX.Element;

export default TextType;
