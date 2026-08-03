import { TRANSITION } from "../site-content";
import CrystalScene from "./CrystalScene";

/**
 * Passagem entre a hero e o corpo da página. O fundo desce do preto da hero
 * para o `--night`, e um fio vertical carrega um ponto de luz — a onda do
 * ponteiro da hero virando sinal em viagem.
 */
export default function SignalWatch(): React.JSX.Element {
  return (
    <section
      className="section signal-watch"
      data-testid="section-vigilia"
      data-chapter="vigilia"
      aria-label="A vigília"
    >
      <div className="signal-watch__thread" aria-hidden="true">
        <span className="signal-watch__spark" />
      </div>
      <p className="signal-watch__line">{TRANSITION.line}</p>
      <p className="signal-watch__support">{TRANSITION.support}</p>
      <CrystalScene />
    </section>
  );
}
