import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { KheironLanding } from "@/features/kheiron/KheironLanding";
import {
  sessionCountdown,
  sessionDebutCopy,
} from "@/lib/session-countdown";

const START = "2026-11-28T09:00:00+01:00";

function landingHtml(
  nowIso: string,
  openSessions: { id: string; label: string }[] = [],
) {
  return renderToStaticMarkup(
    createElement(KheironLanding, {
      offer: { phase: "standard", paymentLink: "https://buy.stripe.com/test", paidCount: 5 },
      nowIso,
      openSessions,
    }),
  );
}

describe("compte à rebours Kheiron", () => {
  it("annonce J-n tant que le début est dans plus d'un jour", () => {
    const countdown = sessionCountdown(new Date("2026-11-20T09:00:00+01:00"), START);
    expect(countdown.started).toBe(false);
    expect(countdown.short).toBe("J-8");
    expect(sessionDebutCopy(countdown)).toBe("Début dans J-8");
  });

  it("dit « Début aujourd'hui » le jour J, avant l'heure de début", () => {
    const countdown = sessionCountdown(new Date("2026-11-28T08:00:00+01:00"), START);
    expect(countdown.started).toBe(false);
    expect(countdown.short).toBe("aujourd'hui");
    expect(sessionDebutCopy(countdown)).toBe("Début aujourd'hui");
  });

  it("retire « Début dans » dès que la date de début est passée", () => {
    const countdown = sessionCountdown(new Date("2026-12-21T09:57:00+01:00"), START);
    expect(countdown.started).toBe(true);
    expect(countdown.short).toBeNull();
    expect(sessionDebutCopy(countdown)).toBeNull();
  });
});

describe("landing Kheiron, délai avant le stage", () => {
  it("écrit « Début aujourd'hui » le jour J, avant l'heure de début", () => {
    const html = landingHtml("2026-11-28T08:00:00+01:00");
    expect(html).toContain("Début aujourd&#x27;hui");
    expect(html).toContain("Début <b>aujourd&#x27;hui</b>");
    expect(html).not.toContain("Début dans aujourd");
  });

  it("n'écrit plus « Début dans » une fois le début passé", () => {
    const html = landingHtml("2026-12-21T09:57:00+01:00");
    expect(html).not.toContain("Début dans");
    expect(html).not.toContain("Début du stage dans");
    expect(html).toContain("Session unique");
  });

  it("affiche le bouton sessions s'il reste une session ouverte", () => {
    const html = landingHtml("2026-11-20T09:00:00+01:00", [
      { id: "28", label: "Session du 28 novembre au 6 décembre 2026" },
    ]);
    expect(html).toContain("Voir toutes les sessions");
    expect(html).toContain("Session du 28 novembre au 6 décembre 2026");
    expect(html).not.toContain("Aucune session ouverte pour le moment.");
  });

  it("annonce qu'aucune session n'est ouverte s'il n'en reste plus", () => {
    const html = landingHtml("2026-12-21T09:57:00+01:00");
    expect(html).toContain("Aucune session ouverte pour le moment.");
    expect(html).not.toContain("Voir toutes les sessions");
  });

  it("garde le badge des dates tant qu'une session est ouverte", () => {
    const html = landingHtml("2026-11-20T09:00:00+01:00", [
      { id: "28", label: "Session du 28 novembre au 6 décembre 2026" },
    ]);
    expect(html).toContain("28–29 nov.");
    expect(html).toContain("5–6 déc.");
  });

  it("retire le badge des dates une fois les sessions terminées", () => {
    const html = landingHtml("2026-12-21T09:57:00+01:00");
    expect(html).not.toContain("28–29 nov.");
    expect(html).not.toContain("5–6 déc.");
  });
});
