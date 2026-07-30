import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingSections from "./LandingSections";

describe("LandingSections", () => {
  it("renders four labelled, anchorable landing sections", () => {
    render(<LandingSections />);

    expect(screen.getByTestId("landing-section-vision")).toHaveAttribute("id", "vision");
    expect(screen.getByTestId("landing-section-features")).toHaveAttribute("id", "features");
    expect(screen.getByTestId("landing-section-experience")).toHaveAttribute("id", "experience");
    expect(screen.getByTestId("landing-section-contact")).toHaveAttribute("id", "contact");
    expect(
      screen.getByRole("heading", { name: "A matéria encontra o movimento" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Uma linguagem visual que faz profundidade, luz e intenção parecerem uma só coisa.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Refração controlada" })).toBeInTheDocument();
    expect(screen.getByText("A luz orienta o olhar sem interromper a leitura.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Movimento responsivo" })).toBeInTheDocument();
    expect(screen.getByText("Cada gesto responde com ritmo e precisão.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Profundidade sem ruído" })).toBeInTheDocument();
    expect(
      screen.getByText("Camadas que revelam o essencial em cada superfície."),
    ).toBeInTheDocument();
    expect(screen.getByText("01 Ver")).toBeInTheDocument();
    expect(screen.getByText("02 Sentir")).toBeInTheDocument();
    expect(screen.getByText("03 Avançar")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Pronto para atravessar a superfície?" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar uma conversa" })).toHaveAttribute(
      "href",
      "mailto:hello@lumen.studio",
    );
  });
});
