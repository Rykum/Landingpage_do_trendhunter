import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingSections from "./LandingSections";

describe("LandingSections", () => {
  it("contrasts the current pain with the product outcome", () => {
    render(<LandingSections />);

    const section = screen.getByTestId("landing-section-problema");
    expect(section).toHaveAttribute("id", "problema");
    expect(screen.getByText("Hoje")).toBeInTheDocument();
    expect(screen.getByText("Com o Trend Hunter")).toBeInTheDocument();
  });

  it("presents the four product pillars", () => {
    render(<LandingSections />);

    expect(screen.getByTestId("landing-section-recursos")).toHaveAttribute(
      "id",
      "recursos",
    );
    expect(
      screen.getByRole("heading", { name: "Conteúdo viral" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Preços e concorrência" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Informação sob medida" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Automação de tarefas" }),
    ).toBeInTheDocument();
  });

  it("walks through the three steps in order", () => {
    render(<LandingSections />);

    const steps = screen
      .getByTestId("landing-section-como")
      .querySelectorAll("li");

    expect(steps).toHaveLength(3);
    expect(steps[0]).toHaveTextContent("Você define o critério");
    expect(steps[2]).toHaveTextContent("O alerta chega explicado");
  });

  it("closes with a WhatsApp CTA", () => {
    render(<LandingSections />);

    const cta = screen
      .getByTestId("landing-section-contato")
      .querySelector('a[href^="https://wa.me/"]');

    expect(cta).toHaveAttribute("href", "https://wa.me/5545999785734");
  });

  it("hides the Telegram CTA while no channel link exists", () => {
    render(<LandingSections />);

    expect(
      screen.queryByRole("link", { name: /Telegram/ }),
    ).not.toBeInTheDocument();
  });
});
