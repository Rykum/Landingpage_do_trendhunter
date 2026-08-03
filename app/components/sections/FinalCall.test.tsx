import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CONTACT, FINAL_CTA } from "../site-content";
import FinalCall from "./FinalCall";

describe("FinalCall", () => {
  it("fecha com a frase forte e o reforço de confiança", () => {
    render(<FinalCall />);

    expect(
      screen.getByRole("heading", { name: FINAL_CTA.title }),
    ).toBeVisible();
    expect(screen.getByText(FINAL_CTA.reassurance)).toBeVisible();
  });

  it("oferece o WhatsApp como ação principal", () => {
    render(<FinalCall />);

    const primary = screen.getByRole("link", {
      name: FINAL_CTA.whatsappLabel,
    });
    expect(primary).toHaveAttribute("href", CONTACT.whatsapp);
    expect(primary).toHaveClass("button--primary");
  });

  it("mantém a ação secundária discreta, fora do estilo de botão", () => {
    render(<FinalCall />);

    const secondary = screen.getByRole("link", {
      name: new RegExp(FINAL_CTA.secondaryLabel),
    });
    expect(secondary).toHaveAttribute("href", CONTACT.app);
    expect(secondary).not.toHaveClass("button");
  });

  it("esconde o Telegram enquanto não houver canal", () => {
    render(<FinalCall />);

    expect(CONTACT.telegram).toBeNull();
    expect(
      screen.queryByRole("link", { name: /Telegram/ }),
    ).not.toBeInTheDocument();
  });

  it("esconde a íris de fundo dos leitores de tela", () => {
    const { container } = render(<FinalCall />);

    expect(container.querySelector(".final-call__iris")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
