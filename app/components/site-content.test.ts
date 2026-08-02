import { describe, expect, it } from "vitest";
import {
  ALERT,
  BRAND,
  CONTACT,
  FINAL_CTA,
  HERO,
  HOW,
  OBJECTIONS,
  PILLARS,
  PROBLEM,
  PROOF,
  TRANSITION,
} from "./site-content";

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

describe("conteúdo da narrativa abaixo da hero", () => {
  it("pareia cada dor de hoje com um ganho do produto", () => {
    expect(PROBLEM.before.items).toHaveLength(PROBLEM.after.items.length);
    expect(PROBLEM.after.items[1]).toContain("ainda dá para agir");
  });

  it("guarda a frase de transição", () => {
    expect(TRANSITION.line).toBe(
      "A internet não para quando você fecha o app.",
    );
  });

  it("descreve os três estágios da demonstração", () => {
    expect(ALERT.stages).toHaveLength(3);
  });

  it("carrega o alerta real com o score verificado", () => {
    expect(ALERT.sample.score).toBe(48);
    expect(ALERT.sample.scoreMax).toBe(100);
    expect(ALERT.sample.published).toBe("19 horas atrás");
    expect(ALERT.sample.metrics.map((metric) => metric.value)).toEqual([
      "222.6K",
      "11.7K",
      "148",
    ]);
  });

  it("aponta o print original como prova", () => {
    expect(ALERT.sample.proofHref).toBe("/trendhunter.jpeg");
  });

  it("mantém em null tudo que ainda não é verificável", () => {
    expect(PROOF.clientCount).toBeNull();
    expect(PROOF.testimonial).toBeNull();
    expect(OBJECTIONS.pricing).toBeNull();
  });

  it("registra o cliente em operação com nome e link", () => {
    expect(PROOF.client?.name).toBe("Fractus.Vamp");
    expect(PROOF.client?.href).toBe("https://fractusvamp.vercel.app");
  });

  it("reforça a confiança no fechamento", () => {
    expect(FINAL_CTA.reassurance).toContain("Sem cadastro");
  });
});
