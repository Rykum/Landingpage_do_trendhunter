import GlassSurface from "./GlassSurface";
import { BRAND, CONTACT } from "./site-content";

export default function LiquidGlassNavbar(): React.JSX.Element {
  return (
    <div className="liquid-glass-navbar">
      <GlassSurface
        as="nav"
        aria-label="Navegação principal"
        className="liquid-glass-navbar__capsule"
        radius={999}
        bezel={14}
        blur={2}
        data-testid="liquid-glass-navbar"
      >
        <a className="liquid-glass-navbar__brand" href="#top">
          {BRAND.name}
        </a>
        <div className="liquid-glass-navbar__links">
          {BRAND.nav.map((entry) => (
            <a key={entry.href} href={entry.href}>
              {entry.label}
            </a>
          ))}
        </div>
        <a
          className="liquid-glass-navbar__cta"
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer noopener"
        >
          {BRAND.ctaLabel}
        </a>
      </GlassSurface>
    </div>
  );
}
