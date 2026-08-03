import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AlertCard from "./AlertCard";

describe("AlertCard", () => {
  it("transcreve o alerta real recebido no Telegram", () => {
    render(<AlertCard />);

    expect(screen.getByText("Novo vídeo em ascensão!")).toBeVisible();
    expect(screen.getByText("YouTube")).toBeVisible();
    expect(screen.getByText("48")).toBeVisible();
    expect(screen.getByText("19 horas atrás")).toBeVisible();
    expect(screen.getByText("222.6K")).toBeVisible();
    expect(screen.getByText("POV: Mundo Invertido")).toBeVisible();
  });

  it("descreve o score para leitores de tela", () => {
    render(<AlertCard />);

    const meter = screen.getByRole("meter", { name: /score/i });
    expect(meter).toHaveAttribute("aria-valuenow", "48");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
  });

  it("liga a legenda ao print original em nova aba", () => {
    render(<AlertCard />);

    const proof = screen.getByRole("link", { name: "Ver o print original" });
    expect(proof).toHaveAttribute("href", "/trendhunter.jpeg");
    expect(proof).toHaveAttribute("target", "_blank");
    expect(proof).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("rotula cada métrica por texto, sem depender de ícone", () => {
    render(<AlertCard />);

    expect(screen.getByText("Visualizações")).toBeVisible();
    expect(screen.getByText("Curtidas")).toBeVisible();
    expect(screen.getByText("Comentários")).toBeVisible();
  });

  it("expõe cada linha do alerta para a animação em sequência", () => {
    const { container } = render(<AlertCard />);

    expect(
      container.querySelectorAll(".alert-card__row").length,
    ).toBeGreaterThanOrEqual(5);
  });
});
