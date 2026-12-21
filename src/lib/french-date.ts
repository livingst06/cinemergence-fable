import {
  formatMonthPeriodLabel,
  isSameMonth,
  monthGrid,
  toDayKey,
} from "@/lib/session-calendar";

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const FR_DAY = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const ISO_DATE_TIME = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/;
const FR_DATE_TIME = /^(\d{1,2}\/\d{1,2}\/\d{4})[ T](\d{1,2}):(\d{2})$/;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function isRealDay(year: number, month: number, day: number): boolean {
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/** ISO `YYYY-MM-DD` → `JJ/MM/AAAA`. */
export function formatFrenchDate(iso: string | undefined | null): string {
  if (!iso) return "";
  const match = iso.slice(0, 10).match(ISO_DAY);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isRealDay(year, month, day)) return "";
  return `${pad2(day)}/${pad2(month)}/${year}`;
}

/** `JJ/MM/AAAA` → ISO `YYYY-MM-DD`, ou `null` si invalide. */
export function parseFrenchDate(input: string): string | null {
  const match = input.trim().match(FR_DAY);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (!isRealDay(year, month, day)) return null;
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** ISO `YYYY-MM-DDTHH:mm` → `JJ/MM/AAAA HH:mm`. */
export function formatFrenchDateTime(iso: string | undefined | null): string {
  if (!iso) return "";
  const match = iso.match(ISO_DATE_TIME);
  if (!match) return "";
  const day = formatFrenchDate(match[1]);
  if (!day) return "";
  const hour = Number(match[2]);
  const minute = Number(match[3]);
  if (hour > 23 || minute > 59) return "";
  return `${day} ${pad2(hour)}:${pad2(minute)}`;
}

/** `JJ/MM/AAAA HH:mm` → ISO `YYYY-MM-DDTHH:mm`, ou `null` si invalide. */
export function parseFrenchDateTime(input: string): string | null {
  const match = input.trim().match(FR_DATE_TIME);
  if (!match) return null;
  const day = parseFrenchDate(match[1]!);
  if (!day) return null;
  const hour = Number(match[2]);
  const minute = Number(match[3]);
  if (hour > 23 || minute > 59) return null;
  return `${day}T${pad2(hour)}:${pad2(minute)}`;
}

export function maskFrenchDate(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function maskFrenchDateTime(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 12);
  const date = maskFrenchDate(digits.slice(0, 8));
  if (digits.length <= 8) return date;
  if (digits.length <= 10) return `${date} ${digits.slice(8)}`;
  return `${date} ${digits.slice(8, 10)}:${digits.slice(10)}`;
}

const FRENCH_WEEKDAY_LETTERS = ["L", "M", "M", "J", "V", "S", "D"] as const;

export type FrenchDatePickerDay = {
  iso: string;
  day: number;
  inMonth: boolean;
};

export type FrenchDatePickerMonth = {
  label: string;
  weekdays: typeof FRENCH_WEEKDAY_LETTERS;
  days: FrenchDatePickerDay[];
};

/** Grille mensuelle FR, semaine du lundi au dimanche. `monthIndex` : 0 = janvier. */
export function frenchDatePickerMonth(
  year: number,
  monthIndex: number,
): FrenchDatePickerMonth {
  const cursor = new Date(year, monthIndex, 1);
  return {
    label: formatMonthPeriodLabel(cursor),
    weekdays: FRENCH_WEEKDAY_LETTERS,
    days: monthGrid(cursor).map((date) => ({
      iso: toDayKey(date),
      day: date.getDate(),
      inMonth: isSameMonth(date, cursor),
    })),
  };
}
