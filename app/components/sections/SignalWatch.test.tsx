import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import SignalWatch from "./SignalWatch";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("SignalWatch", () => {
  it("apresenta a frase de posicionamento sem depender de animação", () => {
    render(<SignalWatch />);

    expect(
      screen.getByText("A internet não para quando você fecha o app."),
    ).toBeVisible();
    expect(screen.getByText("Alguma coisa precisa continuar olhando.")).toBeVisible();
  });

  it("não oferece nenhum call to action", () => {
    render(<SignalWatch />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("esconde o fio decorativo dos leitores de tela", () => {
    const { container } = render(<SignalWatch />);

    expect(container.querySelector(".signal-watch__thread")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
