import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import ChapterBackdrop from "./ChapterBackdrop";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("ChapterBackdrop", () => {
  it("renderiza uma camada decorativa invisível para leitores de tela", () => {
    const { container } = render(<ChapterBackdrop />);
    const layer = container.querySelector(".chapter-backdrop");

    expect(layer).toBeInTheDocument();
    expect(layer).toHaveAttribute("aria-hidden", "true");
  });

  it("nasce no primeiro capítulo, sem depender de JavaScript", () => {
    const { container } = render(<ChapterBackdrop />);

    expect(container.querySelector(".chapter-backdrop")).toHaveAttribute(
      "data-chapter",
      "vigilia",
    );
  });

  it("não introduz nenhum conteúdo legível", () => {
    render(<ChapterBackdrop />);

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
