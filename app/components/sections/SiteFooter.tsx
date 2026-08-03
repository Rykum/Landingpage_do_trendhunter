import { BRAND, CONTACT, FOOTER } from "../site-content";

export default function SiteFooter(): React.JSX.Element {
  // role="contentinfo" explícito: o rodapé renderiza dentro de <main> em
  // LandingSections, e <footer> só mapeia para o landmark contentinfo
  // quando não está aninhado em main/section/article/nav/aside — sem o
  // papel explícito ele fica inalcançável por navegação de landmarks.
  return (
    <footer
      className="site-footer"
      data-testid="site-footer"
      role="contentinfo"
    >
      <div className="site-footer__brand">
        <p className="site-footer__name">{BRAND.name}</p>
        <p className="site-footer__tagline">{FOOTER.tagline}</p>
      </div>

      <nav className="site-footer__nav" aria-label={FOOTER.navLabel}>
        {BRAND.nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="site-footer__contact">
        <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer noopener">
          WhatsApp
        </a>
        {CONTACT.telegram ? (
          <a href={CONTACT.telegram} target="_blank" rel="noreferrer noopener">
            Telegram
          </a>
        ) : null}
      </div>
    </footer>
  );
}
