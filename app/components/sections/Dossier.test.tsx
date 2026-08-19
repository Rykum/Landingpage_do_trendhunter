import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { PROOF } from "../site-content";
import Dossier from "./Dossier";

// A seção passou a usar useGsap para a subida. Sem esta porta o hook dispara
// `import("gsap")`, que resolve depois do fim do teste — e o ambiente já
// derrubado transforma isso em rejeição não tratada. Mesmo arranjo das
// outras seções animadas.
beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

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

  it("não traz imagem nenhuma: a prova aqui é texto", () => {
    // A seção troca de material de propósito — nenhum vidro, nenhum
    // gradiente, nenhuma foto. A evidência continua acessível pelo link do
    // balanço, que é o caminho real.
    const { container } = render(<Dossier />);

    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".scroll-expand")).toBeNull();
  });

  it("põe o conteúdo num invólucro próprio, que é o que sobe", () => {
    // A seção é o trilho da rolagem e precisa ficar parada; quem se move é
    // o invólucro. Se o GSAP passar a animar a seção, o ScrollTrigger perde
    // a referência de posição que ele mesmo usa para medir.
    const { container } = render(<Dossier />);

    const riser = container.querySelector(".dossier__riser");
    expect(riser).not.toBeNull();
    expect(riser?.querySelector(".dossier__ledger")).not.toBeNull();
    expect(container.querySelector("section")).toHaveClass("dossier");
  });
});
