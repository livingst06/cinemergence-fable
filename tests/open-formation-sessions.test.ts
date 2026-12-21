import { describe, expect, it } from "vitest";

import { openFormationSessions } from "@/lib/open-formation-sessions";

const NOW = new Date("2026-12-21T12:00:00+01:00");

describe("sessions ouvertes d'une formation", () => {
  it("garde une session active dont la fin n'est pas passée", () => {
    const sessions = openFormationSessions(
      [
        {
          active: true,
          dateDebut: "2026-12-20",
          dateFin: "2026-12-22",
        },
      ],
      NOW,
    );
    expect(sessions).toHaveLength(1);
  });

  it("garde une session active qui se termine aujourd'hui", () => {
    const sessions = openFormationSessions(
      [{ active: true, dateDebut: "2026-12-18", dateFin: "2026-12-21" }],
      NOW,
    );
    expect(sessions).toHaveLength(1);
  });

  it("écarte une session active déjà terminée", () => {
    const sessions = openFormationSessions(
      [{ active: true, dateDebut: "2026-11-28", dateFin: "2026-12-06" }],
      NOW,
    );
    expect(sessions).toHaveLength(0);
  });

  it("écarte une session inactive même si les dates sont à venir", () => {
    const sessions = openFormationSessions(
      [{ active: false, dateDebut: "2027-01-10", dateFin: "2027-01-12" }],
      NOW,
    );
    expect(sessions).toHaveLength(0);
  });
});
