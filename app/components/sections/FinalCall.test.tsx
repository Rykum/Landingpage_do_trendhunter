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

  it("não carrega fundo próprio: o do encerramento é camada de página", () => {
    // A camada de quadrados é `position: fixed` e mora em page.tsx, junto
    // das outras três de fundo. Presa aqui dentro ela deslizaria com a
    // rolagem enquanto o plasma, fixo, ficava parado — e era isso que fazia
    // a passagem parecer errada. Se ela voltar para cá, o defeito volta.
    const { container } = render(<FinalCall />);

    expect(container.querySelector(".final-call__backdrop")).toBeNull();
    expect(container.querySelector(".acid-backdrop")).toBeNull();
  });

  it("não deixa resquício da íris nem da orla que a camada fixa dispensou", () => {
    // A íris respirava num @keyframes e desenhava dois anéis; a orla era o
    // SVG que disfarçava a fronteira. Com o cruzamento entre camadas fixas
    // não há fronteira a disfarçar, e nenhum dos dois deve reaparecer.
    const { container } = render(<FinalCall />);

    expect(container.querySelector(".final-call__iris")).toBeNull();
    expect(container.querySelector(".final-call__iris-ring")).toBeNull();
    expect(container.querySelector(".final-call__seam")).toBeNull();
    expect(container.querySelector("svg")).toBeNull();
  });
});
