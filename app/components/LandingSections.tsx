import GlassSurface from "./GlassSurface";
import AlertShowcase from "./sections/AlertShowcase";
import Dossier from "./sections/Dossier";
import NoiseField from "./sections/NoiseField";
import Objections from "./sections/Objections";
import PillarOrbit from "./sections/PillarOrbit";
import SignalRoute from "./sections/SignalRoute";
import SignalWatch from "./sections/SignalWatch";
import { CONTACT, FINAL_CTA } from "./site-content";

export default function LandingSections(): React.JSX.Element {
  return (
    <>
      <SignalWatch />

      <NoiseField />

      <AlertShowcase />

      <PillarOrbit />

      <SignalRoute />

      <Dossier />

      <Objections />

      {/* Seções legadas. Cada task seguinte substitui uma delas. */}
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
