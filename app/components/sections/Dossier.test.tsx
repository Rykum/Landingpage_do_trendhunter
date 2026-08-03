import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PROOF } from "../site-content";
import Dossier from "./Dossier";

describe("Dossier", () => {
  it("lista cada campo verificável do dossiê", () => {
    render(<Dossier />);

    PROOF.entries.forEach((entry) => {
      expect(screen.getByText(entry.label)).toBeVisible();
      expect(screen.getByText(entry.value)).toBeVisible();
    });
  });

  it("cita o cliente em operação com link em nova aba", () => {
    render(<Dossier />);

    const link = screen.getByRole("link", { name: "Fractus.Vamp" });
    expect(link).toHaveAttribute("href", "https://fractusvamp.vercel.app");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("oferece o print do alerta como evidência", () => {
    render(<Dossier />);

    expect(
      screen.getByRole("link", { name: /print/i }),
    ).toHaveAttribute("href", "/trendhunter.jpeg");
  });

  it("não renderiza marcação para dados ainda não confirmados", () => {
    const { container } = render(<Dossier />);

    expect(PROOF.clientCount).toBeNull();
    expect(PROOF.testimonial).toBeNull();
    expect(container.querySelector(".dossier__count")).not.toBeInTheDocument();
    expect(
      container.querySelector(".dossier__testimonial"),
    ).not.toBeInTheDocument();
  });
});
