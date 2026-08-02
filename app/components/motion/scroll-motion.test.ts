import { describe, expect, it } from "vitest";
import {
  clamp01,
  scatterOffset,
  stageProgress,
  stagger,
} from "./scroll-motion";

describe("clamp01", () => {
  it("limita o intervalo a 0 e 1", () => {
    expect(clamp01(-3)).toBe(0);
    expect(clamp01(0.42)).toBe(0.42);
    expect(clamp01(9)).toBe(1);
  });
});

describe("stageProgress", () => {
  it("divide o progresso em estágios iguais", () => {
    expect(stageProgress(0, 3)).toEqual({ index: 0, local: 0 });
    expect(stageProgress(0.5, 3)).toEqual({ index: 1, local: 0.5 });
  });

  it("mantém o último estágio completo no fim do percurso", () => {
    expect(stageProgress(1, 3)).toEqual({ index: 2, local: 1 });
  });

  it("trata progresso fora do intervalo sem estourar o índice", () => {
    expect(stageProgress(4, 3).index).toBe(2);
    expect(stageProgress(-1, 3).index).toBe(0);
  });

  it("devolve o estágio zero quando não há estágios", () => {
    expect(stageProgress(0.7, 0)).toEqual({ index: 0, local: 0 });
  });
});

describe("scatterOffset", () => {
  it("é determinístico para a mesma semente e índice", () => {
    expect(scatterOffset(7, 2)).toEqual(scatterOffset(7, 2));
  });

  it("gera posições distintas para índices distintos", () => {
    expect(scatterOffset(7, 0)).not.toEqual(scatterOffset(7, 1));
  });

  it("mantém o deslocamento dentro dos limites de composição", () => {
    for (let index = 0; index < 12; index += 1) {
      const offset = scatterOffset(7, index);
      expect(Math.abs(offset.x)).toBeLessThanOrEqual(34);
      expect(Math.abs(offset.y)).toBeLessThanOrEqual(18);
      expect(Math.abs(offset.rotate)).toBeLessThanOrEqual(7);
    }
  });
});

describe("stagger", () => {
  it("começa o primeiro item no início do percurso", () => {
    expect(stagger(0, 4, 0)).toBe(0);
  });

  it("completa o último item no fim do percurso", () => {
    expect(stagger(3, 4, 1)).toBe(1);
  });

  it("mantém o último item parado enquanto o primeiro avança", () => {
    expect(stagger(3, 4, 0.1)).toBe(0);
    expect(stagger(0, 4, 0.1)).toBeGreaterThan(0);
  });

  it("acompanha o progresso direto quando há um único item", () => {
    expect(stagger(0, 1, 0.3)).toBe(0.3);
  });
});
