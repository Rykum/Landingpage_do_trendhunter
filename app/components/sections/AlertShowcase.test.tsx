import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import { ALERT } from "../site-content";
import AlertShowcase, { sourceMarkSrc } from "./AlertShowcase";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("AlertShowcase", () => {
  it("apresenta os três estágios da entrega em ordem", () => {
    render(<AlertShowcase />);

    const stages = screen.getAllByRole("listitem", { name: /estágio/i });
    expect(stages).toHaveLength(3);
    expect(stages[0]).toHaveTextContent(ALERT.stages[0].title);
    expect(stages[2]).toHaveTextContent(ALERT.stages[2].title);
  });

  it("lista as fontes monitoradas, cada uma com sua marca", () => {
    const { container } = render(<AlertShowcase />);

    // Escopado à lista de fontes: "YouTube" também aparece no card de
    // exemplo (ALERT.sample.platform), então uma busca global por texto
    // encontraria as duas ocorrências.
    const sourcesList = container.querySelector(".alert-showcase__sources");
    expect(sourcesList).not.toBeNull();

    ALERT.sources.forEach((source) => {
      const item = within(sourcesList as HTMLElement).getByText(source);
      expect(item).toBeVisible();

      const mark = item.closest("li")?.querySelector("img");
      expect(mark).not.toBeNull();
      expect(mark).toHaveAttribute("alt", "");
      expect(mark?.parentElement).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("mostra o alerta completo sem depender de scroll", () => {
    render(<AlertShowcase />);

    expect(screen.getByText(ALERT.sample.headline)).toBeVisible();
    expect(screen.getByText(ALERT.sample.topic)).toBeVisible();
  });

  it("mantém o título legível e íntegro sob movimento reduzido", async () => {
    // Sem movimento não há digitação: o h2 mostra a frase inteira de uma vez,
    // e o TextType — que importa gsap estaticamente — nunca é carregado.
    render(<AlertShowcase />);

    const heading = screen.getByRole("heading", { name: ALERT.title });
    expect(heading).toBeVisible();
    expect(heading).toHaveTextContent(ALERT.title);
    expect(document.querySelector(".text-type")).not.toBeInTheDocument();
  });

  it("nomeia a seção pelo título completo, não pelo texto em digitação", () => {
    const { container } = render(<AlertShowcase />);
    const section = container.querySelector("section");

    // O aria-labelledby aponta para o h2. Seja qual for o caminho — digitado
    // ou não —, o nome acessível precisa ser a frase inteira: é por ele que a
    // seção se anuncia na lista de regiões do leitor de tela.
    expect(section).toHaveAttribute("aria-labelledby", "alerta-titulo");
    expect(document.getElementById("alerta-titulo")).toHaveTextContent(
      ALERT.title,
    );
  });

  it("não desfoca as bordas: as transições são das camadas de fundo", () => {
    /*
     * Havia aqui um GradualBlur em cada borda, e ele desfocava a coisa
     * errada. `.section` tem `isolation: isolate`, o que cria um contexto de
     * empilhamento; um `backdrop-filter` lá dentro só enxerga o que é
     * pintado *dentro* desse contexto, e as camadas de fundo da página são
     * `fixed` em z-index 0, fora dele. Sem fundo para desfocar, o que
     * sobrava sob o filtro era o próprio texto da seção — e com `zIndex: 2`
     * a camada ainda passava por cima dele.
     *
     * A passagem entre seções é resolvida pelo cruzamento das camadas
     * fixas de fundo, que é o sistema que a página usa em todo o resto.
     */
    const { container } = render(<AlertShowcase />);

    expect(container.querySelector(".gradual-blur")).toBeNull();
  });

  it("nunca pina a seção: o scroll do documento continua livre", () => {
    // A seção não deve depender de ScrollTrigger com pin — a coreografia de
    // entrada roda uma vez e solta a rolagem. Testado pelo comportamento
    // (altura do documento não é fixada) em vez do texto-fonte do
    // componente, que falsearia com qualquer identificador futuro contendo
    // "pin" (spinner, mapping, ...).
    const { container } = render(<AlertShowcase />);
    const section = container.querySelector("section");

    expect(section).not.toHaveStyle({ position: "fixed" });
    expect(document.body.style.overflow).not.toBe("hidden");
  });
});

describe("sourceMarkSrc", () => {
  it("devolve o caminho da marca para um nome conhecido", () => {
    expect(sourceMarkSrc("TikTok")).toBe("/marcas/tiktok.svg");
    expect(sourceMarkSrc("Sites e canais")).toBe("/marcas/canais.svg");
  });

  it("devolve null para um nome desconhecido, nunca a marca errada", () => {
    expect(sourceMarkSrc("Plataforma inexistente")).toBeNull();
  });
});
