import { CONTACT, FINAL_CTA } from "../site-content";
import FinalCallTitle from "./FinalCallTitle";

/**
 * Encerramento. O fundo é próprio desta seção — os quadrados ácidos, presos
 * a ela — e não o gradiente de capítulo nem o plasma que valem no resto da
 * página. Sem card: o texto é a composição.
 */
export default function FinalCall(): React.JSX.Element {
  return (
    <section
      id="contato"
      className="section final-call"
      data-testid="landing-section-contato"
      data-chapter="cta"
      aria-labelledby="contato-titulo"
    >
      <FinalCallTitle />
      <p className="final-call__body">{FINAL_CTA.body}</p>

      <div className="final-call__actions">
        <a
          className="button button--primary"
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer noopener"
        >
          {FINAL_CTA.whatsappLabel}
        </a>
        {CONTACT.telegram ? (
          <a
            className="button button--ghost"
            href={CONTACT.telegram}
            target="_blank"
            rel="noreferrer noopener"
          >
            {FINAL_CTA.telegramLabel}
          </a>
        ) : null}
      </div>

      <a
        className="final-call__secondary"
        href={CONTACT.app}
        target="_blank"
        rel="noreferrer noopener"
      >
        {FINAL_CTA.secondaryLabel} <span aria-hidden="true">→</span>
      </a>

      <p className="final-call__reassurance">{FINAL_CTA.reassurance}</p>
    </section>
  );
}
