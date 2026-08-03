import { ALERT, PROOF } from "../site-content";

/**
 * Prova. A seção troca de material de propósito: nenhum vidro, nenhum
 * gradiente, nenhum brilho. Depois de sete telas de atmosfera, credibilidade
 * se comunica por contenção. Todo campo sem confirmação é null em
 * site-content e não gera marcação nenhuma aqui.
 */
export default function Dossier(): React.JSX.Element {
  return (
    <section
      id="prova"
      className="section dossier"
      data-testid="section-prova"
      data-chapter="dossie"
      aria-labelledby="prova-titulo"
    >
      <header className="section__header">
        <p className="section__eyebrow">{PROOF.eyebrow}</p>
        <h2 id="prova-titulo" className="section__title">
          {PROOF.title}
        </h2>
      </header>

      <dl className="dossier__ledger">
        {PROOF.entries.map((entry) => (
          <div key={entry.label} className="dossier__row">
            <dt className="section__label">{entry.label}</dt>
            <dd>{entry.value}</dd>
          </div>
        ))}

        {PROOF.client ? (
          <div className="dossier__row">
            <dt className="section__label">{PROOF.client.label}</dt>
            <dd>
              <a
                href={PROOF.client.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                {PROOF.client.name}
              </a>
            </dd>
          </div>
        ) : null}

        {PROOF.clientCount ? (
          <div className="dossier__row dossier__count">
            <dt className="section__label">Clientes ativos</dt>
            <dd>{PROOF.clientCount}</dd>
          </div>
        ) : null}

        <div className="dossier__row">
          <dt className="section__label">Evidência</dt>
          <dd>
            <a
              href={ALERT.sample.proofHref}
              target="_blank"
              rel="noreferrer noopener"
            >
              {ALERT.sample.proofLabel}
            </a>
          </dd>
        </div>
      </dl>

      {PROOF.testimonial ? (
        <blockquote className="dossier__testimonial">
          <p>{PROOF.testimonial.quote}</p>
          <footer>{PROOF.testimonial.name}</footer>
        </blockquote>
      ) : null}
    </section>
  );
}
