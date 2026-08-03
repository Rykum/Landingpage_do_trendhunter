import { CONTACT, FINAL_CTA } from "../site-content";

/**
 * Encerramento. A íris da hero volta, agora sozinha e respirando devagar —
 * o mesmo motivo, sem imagem nenhuma. Sem card: o texto é a composição.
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
      <svg
        className="final-call__iris"
        viewBox="0 0 400 400"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id="final-iris-glow">
            <stop offset="0%" stopColor="var(--signal-hot)" stopOpacity="0.5" />
            <stop offset="45%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="190" fill="url(#final-iris-glow)" />
        <circle
          className="final-call__iris-ring"
          cx="200"
          cy="200"
          r="120"
        />
        <circle className="final-call__iris-ring" cx="200" cy="200" r="86" />
      </svg>

      <h2 id="contato-titulo" className="final-call__title">
        {FINAL_CTA.title}
      </h2>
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
