const DAY_MS = 864e5;
const HOUR_MS = 36e5;
const MINUTE_MS = 6e4;

export type SessionCountdown = {
  started: boolean;
  days: number;
  hours: number;
  minutes: number;
  /** `J-n` avant le jour J, `aujourd'hui` le jour J, `null` une fois le début passé. */
  short: string | null;
};

export function sessionCountdown(now: Date, startIso: string): SessionCountdown {
  const remaining = new Date(startIso).getTime() - now.getTime();
  if (remaining <= 0) {
    return { started: true, days: 0, hours: 0, minutes: 0, short: null };
  }
  const days = Math.floor(remaining / DAY_MS);
  return {
    started: false,
    days,
    hours: Math.floor(remaining / HOUR_MS) % 24,
    minutes: Math.floor(remaining / MINUTE_MS) % 60,
    short: days > 0 ? `J-${days}` : "aujourd'hui",
  };
}

/** Texte public du délai avant le début. `null` dès que le début est passé. */
export function sessionDebutCopy(countdown: SessionCountdown): string | null {
  if (countdown.started || countdown.short == null) return null;
  if (countdown.short === "aujourd'hui") return "Début aujourd'hui";
  return `Début dans ${countdown.short}`;
}
