import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "../../../test/reduced-motion";
import CrystalScene from "./CrystalScene";

beforeEach(() => stubReducedMotion());
afterEach(() => vi.unstubAllGlobals());

describe("CrystalScene", () => {
  it("renderiza um contêiner decorativo, invisível para leitores de tela", () => {
    const { container } = render(<CrystalScene />);
    const mount = container.querySelector(".crystal-scene");

    expect(mount).toBeInTheDocument();
    expect(mount).toHaveAttribute("aria-hidden", "true");
  });

  it("não carrega three.js sob movimento reduzido", () => {
    const { container } = render(<CrystalScene />);

    expect(container.querySelector("canvas")).not.toBeInTheDocument();
    expect(container.querySelector(".crystal-scene")).toHaveAttribute(
      "data-active",
      "false",
    );
  });
});
