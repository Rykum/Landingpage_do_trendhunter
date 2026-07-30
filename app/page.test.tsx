import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page from "./page";

describe("Page", () => {
  it("renders the circular reveal hero as the route content", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: false })),
    );

    render(<Page />);

    expect(screen.getByTestId("circular-reveal-hero")).toBeInTheDocument();
  });
});
