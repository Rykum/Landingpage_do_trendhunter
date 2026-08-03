import GlassSurface from "./GlassSurface";
import { BRAND, CONTACT } from "./site-content";

export default function LiquidGlassNavbar(): React.JSX.Element {
  return (
    <div className="liquid-glass-navbar">
      {/*
        O componente do registro é sempre uma <div> e não aceita `as`. O <nav>
        e o rótulo ficam por fora dele: a semântica e o nome acessível da
        barra não dependem de qual biblioteca desenha o vidro.
      */}
      <nav aria-label="Navegação principal" data-testid="liquid-glass-navbar">
        <GlassSurface
          className="liquid-glass-navbar__capsule"
          // O componente escreve width/height inline sempre, então um `width`
          // em CSS nesta caixa seria regra morta. A medida mora aqui, e só
          // aqui. Strings passam direto; número viraria px.
          width="min(92vw, 72rem)"
          height="auto"
          borderRadius={999}
          backgroundOpacity={0.08}
          saturation={1.4}
          displace={0.6}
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
      </nav>
    </div>
  );
}
