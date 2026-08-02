import GlassSurface from "./GlassSurface";
import SignalWatch from "./sections/SignalWatch";
import { CONTACT, FINAL_CTA, HOW, PILLARS, PROBLEM } from "./site-content";

export default function LandingSections(): React.JSX.Element {
  return (
    <>
      <SignalWatch />

      {/* Seções legadas. Cada task seguinte substitui uma delas. */}
      <section
        id="problema"
        className="landing-section"
        data-testid="landing-section-problema"
      >
        <header className="landing-section__header">
          <p className="section__eyebrow">{PROBLEM.eyebrow}</p>
          <h2 className="section__title">{PROBLEM.title}</h2>
        </header>
        <div className="problem-grid">
          <GlassSurface className="problem-card problem-card--before">
            <h3>{PROBLEM.before.title}</h3>
            <ul>
              {PROBLEM.before.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </GlassSurface>
          <GlassSurface className="problem-card problem-card--after">
            <h3>{PROBLEM.after.title}</h3>
            <ul>
              {PROBLEM.after.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </GlassSurface>
        </div>
      </section>

      <section
        id="recursos"
        className="landing-section"
        data-testid="landing-section-recursos"
      >
        <header className="landing-section__header">
          <p className="section__eyebrow">{PILLARS.eyebrow}</p>
          <h2 className="section__title">{PILLARS.title}</h2>
        </header>
        <div className="pillar-grid">
          {PILLARS.items.map((pillar) => (
            <GlassSurface key={pillar.title} as="article" className="pillar-card">
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
            </GlassSurface>
          ))}
        </div>
      </section>

      <section
        id="como"
        className="landing-section"
        data-testid="landing-section-como"
      >
        <header className="landing-section__header">
          <p className="section__eyebrow">{HOW.eyebrow}</p>
          <h2 className="section__title">{HOW.title}</h2>
        </header>
        <ol className="step-list">
          {HOW.steps.map((step) => (
            <li key={step.number} className="step-list__item">
              <span className="step-list__number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="contato"
        className="landing-section landing-section--final"
        data-testid="landing-section-contato"
      >
        <GlassSurface className="final-cta" radius={36} bezel={22}>
          <h2 className="section__title">{FINAL_CTA.title}</h2>
          <p>{FINAL_CTA.body}</p>
          <div className="final-cta__actions">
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
        </GlassSurface>
      </section>
    </>
  );
}
