import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BRAND, CONTACT, FOOTER } from "../site-content";
import SiteFooter from "./SiteFooter";

describe("SiteFooter", () => {
  it("identifica a marca e o que ela faz", () => {
    render(<SiteFooter />);

    expect(screen.getByText(BRAND.name)).toBeVisible();
    expect(screen.getByText(FOOTER.tagline)).toBeVisible();
  });

  it("repete a navegação como landmark próprio", () => {
    render(<SiteFooter />);

    const nav = screen.getByRole("navigation", { name: FOOTER.navLabel });
    BRAND.nav.forEach((item) => {
      expect(
        screen.getByRole("link", { name: item.label }),
      ).toHaveAttribute("href", item.href);
    });
    expect(nav).toBeInTheDocument();
  });

  it("mantém o WhatsApp acessível no fim da página", () => {
    render(<SiteFooter />);

    expect(
      screen.getByRole("link", { name: /WhatsApp/ }),
    ).toHaveAttribute("href", CONTACT.whatsapp);
  });
});
