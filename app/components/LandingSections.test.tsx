import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingSections from "./LandingSections";

describe("LandingSections", () => {
  it("renders four labelled, anchorable landing sections", () => {
    render(<LandingSections />);

    expect(screen.getByTestId("landing-section-vision")).toHaveAttribute("id", "vision");
    expect(screen.getByTestId("landing-section-features")).toHaveAttribute("id", "features");
    expect(screen.getByTestId("landing-section-experience")).toHaveAttribute("id", "experience");
    expect(screen.getByTestId("landing-section-contact")).toHaveAttribute("id", "contact");
    expect(
      screen.getByRole("heading", { name: "A matÃ©ria encontra o movimento" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar uma conversa" })).toHaveAttribute(
      "href",
      "mailto:hello@lumen.studio",
    );
  });
});
