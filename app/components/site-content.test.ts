import { describe, expect, it } from "vitest";
import { BRAND, CONTACT, HERO, HOW, PILLARS, PROBLEM } from "./site-content";

describe("site-content", () => {
  it("uses the Trend Hunter brand", () => {
    expect(BRAND.name).toBe("TREND HUNTER");
  });

  it("points the WhatsApp CTA at the real number", () => {
    expect(CONTACT.whatsapp).toBe("https://wa.me/5545999785734");
  });

  it("leaves Telegram unset until a real channel exists", () => {
    expect(CONTACT.telegram).toBeNull();
  });

  it("links the secondary CTA to the running app", () => {
    expect(CONTACT.app).toBe("https://trend-hunter-seven.vercel.app");
  });

  it("keeps every nav entry anchored to a section on the page", () => {
    for (const entry of BRAND.nav) {
      expect(entry.href).toMatch(/^#/);
    }
  });

  it("leads with the product promise", () => {
    expect(HERO.title).toBe("Pare de correr atrás da informação.");
  });

  it("describes the four product pillars", () => {
    expect(PILLARS.items).toHaveLength(4);
  });

  it("describes three steps", () => {
    expect(HOW.steps.map((step) => step.number)).toEqual(["01", "02", "03"]);
  });

  it("contrasts the before and after states", () => {
    expect(PROBLEM.before.items.length).toBeGreaterThan(0);
    expect(PROBLEM.after.items.length).toBeGreaterThan(0);
  });
});
