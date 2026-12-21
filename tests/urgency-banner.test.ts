import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { UrgencyBanner } from "@/features/formations/UrgencyBanner";

function banner(nowIso: string, startIso = "2026-11-28T09:00:00+01:00") {
  return renderToStaticMarkup(
    createElement(UrgencyBanner, {
      nowIso,
      startIso,
      lead: "Prochaine session",
      extra: "Places limitées",
      ctaHref: "#sessions",
      ctaLabel: "Voir les sessions",
    }),
  );
}

describe("bandeau d'urgence formation", () => {
  it("affiche le délai tant que le début n'est pas passé", () => {
    const html = banner("2026-11-20T09:00:00+01:00");
    expect(html).toContain("Prochaine session");
    expect(html).toContain("Début dans");
    expect(html).toContain("J-8");
    expect(html).toContain("Places limitées");
    expect(html).toContain("Voir les sessions");
    expect(html).not.toContain("Kheiron");
  });

  it("écrit « Début aujourd'hui » le jour J, avant l'heure de début", () => {
    const html = banner("2026-11-28T08:00:00+01:00");
    expect(html).toContain("Début <b>aujourd&#x27;hui</b>");
    expect(html).not.toContain("Début dans aujourd");
  });

  it("retire « Début dans » une fois le début passé", () => {
    const html = banner("2026-12-21T09:57:00+01:00");
    expect(html).toContain("Prochaine session");
    expect(html).not.toContain("Début dans");
    expect(html).not.toContain("aujourd");
  });
});
