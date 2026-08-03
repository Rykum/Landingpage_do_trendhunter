import { ALERT } from "../site-content";

const SCORE_RADIUS = 26;
const SCORE_CIRCUMFERENCE = 2 * Math.PI * SCORE_RADIUS;
// O card renderiza uma única vez por página, então um id fixo é seguro aqui —
// isto é um componente de servidor, sem useId.
const SCORE_LABEL_ID = "alert-card-score-label";

/**
 * Transcrição fiel de um alerta real entregue no canal de um cliente. O
 * material é deliberadamente diferente do vidro da hero: fundo opaco, raio
 * menor e uma borda esquerda luminosa, ecoando o card de origem no Telegram.
 */
export default function AlertCard(): React.JSX.Element {
  const { sample } = ALERT;
  const filled = (sample.score / sample.scoreMax) * SCORE_CIRCUMFERENCE;

  return (
    <figure className="alert-card">
      <div className="alert-card__row alert-card__head">
        <p className="alert-card__headline">{sample.headline}</p>
      </div>

      <div className="alert-card__row alert-card__score">
        <svg
          className="alert-card__gauge"
          viewBox="0 0 64 64"
          role="meter"
          aria-labelledby={SCORE_LABEL_ID}
          aria-valuenow={sample.score}
          aria-valuemin={0}
          aria-valuemax={sample.scoreMax}
        >
          <circle
            className="alert-card__gauge-track"
            cx="32"
            cy="32"
            r={SCORE_RADIUS}
          />
          <circle
            className="alert-card__gauge-fill"
            cx="32"
            cy="32"
            r={SCORE_RADIUS}
            strokeDasharray={`${filled} ${SCORE_CIRCUMFERENCE}`}
          />
        </svg>
        <p className="alert-card__score-value">
          {/*
           * Sem aria-hidden: precisa estar na árvore de acessibilidade
           * independente de suporte a role="meter" (NVDA sim, VoiceOver
           * inconsistente) — é o dado mais importante da seção. O /100
           * pode continuar oculto porque aria-valuemax já o transmite.
           */}
          <span>{sample.score}</span>
          <span className="alert-card__score-max" aria-hidden="true">
            /{sample.scoreMax}
          </span>
          <span id={SCORE_LABEL_ID} className="section__label">
            {sample.scoreLabel}
          </span>
        </p>
      </div>

      <dl className="alert-card__row alert-card__facts">
        <div>
          <dt className="section__label">{sample.platformLabel}</dt>
          <dd>{sample.platform}</dd>
        </div>
        <div>
          <dt className="section__label">{sample.publishedLabel}</dt>
          <dd>{sample.published}</dd>
        </div>
      </dl>

      <dl className="alert-card__row alert-card__metrics">
        {sample.metrics.map((metric) => (
          <div key={metric.label}>
            <dt className="section__label">{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>

      <div className="alert-card__row alert-card__topic">
        <p className="section__label">{sample.topicLabel}</p>
        <p className="alert-card__topic-value">{sample.topic}</p>
        <ul className="alert-card__tags">
          {sample.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>

      <figcaption className="alert-card__caption">
        {sample.caption}{" "}
        <a href={sample.proofHref} target="_blank" rel="noreferrer noopener">
          {sample.proofLabel}
        </a>
      </figcaption>
    </figure>
  );
}
