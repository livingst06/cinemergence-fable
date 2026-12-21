type SessionOpenState = {
  active: boolean;
  dateFin: string;
};

/** Jour civil à Paris, pour comparer une date de fin de session. */
export function parisDayKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function sessionEndDay(dateFin: string): string | null {
  const day = dateFin.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
}

/** Session encore proposée : ouverte aux inscriptions et pas terminée. */
export function isOpenFormationSession(
  session: SessionOpenState,
  now: Date = new Date(),
): boolean {
  if (!session.active) return false;
  const end = sessionEndDay(session.dateFin);
  if (!end) return false;
  return end >= parisDayKey(now);
}

export function openFormationSessions<T extends SessionOpenState>(
  sessions: T[],
  now: Date = new Date(),
): T[] {
  return sessions.filter((session) => isOpenFormationSession(session, now));
}
