import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import GlassSurface from "./GlassSurface";

/**
 * O componente é do registro @react-bits e desenha vidro com um filtro SVG
 * que o jsdom não rasteriza. O que dá para provar aqui é o contrato de que
 * os consumidores dependem: onde os filhos aparecem, onde a className pousa,
 * e que o caminho sem suporte não deixa a superfície sem estilo.
 */
describe("GlassSurface", () => {
  it("põe os filhos dentro do contêiner de conteúdo", () => {
    const { container } = render(
      <GlassSurface>
        <span>conteúdo</span>
      </GlassSurface>,
    );

    const content = container.querySelector(".glass-surface__content");
    expect(content).toBeInTheDocument();
    expect(content).toHaveTextContent("conteúdo");
  });

  it("aplica a className do consumidor na raiz, ao lado da própria", () => {
    const { container } = render(<GlassSurface className="hero-panel" />);
    const root = container.querySelector(".glass-surface");

    expect(root).toHaveClass("glass-surface");
    expect(root).toHaveClass("hero-panel");
  });

  it("cai no fallback quando o filtro não é suportado", () => {
    // jsdom não implementa backdrop-filter: a atribuição não pega, que é
    // exatamente o que supportsSVGFilters() usa para decidir.
    const { container } = render(<GlassSurface />);

    expect(container.querySelector(".glass-surface--fallback")).toBeInTheDocument();
  });

  /*
   * Valores simples de propósito. O parser de CSS do jsdom não entende
   * `min()` nem `clamp()` e descarta o valor inteiro, devolvendo string
   * vazia — o que os consumidores realmente passam (`min(92vw, 72rem)`) é
   * válido em navegador e não é verificável aqui. O contrato sob teste é o
   * do componente: string passa, número vira px.
   */
  it("aceita medidas em string sem convertê-las para px", () => {
    const { container } = render(<GlassSurface width="100%" height="auto" />);
    const root = container.querySelector<HTMLElement>(".glass-surface");

    expect(root?.style.width).toBe("100%");
    expect(root?.style.height).toBe("auto");
  });

  it("converte medidas numéricas para px", () => {
    const { container } = render(<GlassSurface width={200} height={80} />);
    const root = container.querySelector<HTMLElement>(".glass-surface");

    expect(root?.style.width).toBe("200px");
    expect(root?.style.height).toBe("80px");
  });
});
