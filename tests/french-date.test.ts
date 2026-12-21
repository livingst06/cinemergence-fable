import { describe, expect, it } from "vitest";

import {
  formatFrenchDate,
  formatFrenchDateTime,
  frenchDatePickerMonth,
  parseFrenchDate,
  parseFrenchDateTime,
} from "@/lib/french-date";

describe("formatFrenchDate", () => {
  it("affiche le 1er avril 2027 en 01/04/2027", () => {
    expect(formatFrenchDate("2027-04-01")).toBe("01/04/2027");
  });

  it("affiche le 4 janvier 2027 en 04/01/2027", () => {
    expect(formatFrenchDate("2027-01-04")).toBe("04/01/2027");
  });
});

describe("parseFrenchDate", () => {
  it("lit 01/04/2027 comme le 1er avril", () => {
    expect(parseFrenchDate("01/04/2027")).toBe("2027-04-01");
  });

  it("lit 04/01/2027 comme le 4 janvier", () => {
    expect(parseFrenchDate("04/01/2027")).toBe("2027-01-04");
  });

  it("refuse une date impossible", () => {
    expect(parseFrenchDate("31/02/2027")).toBeNull();
  });
});

describe("formatFrenchDateTime", () => {
  it("affiche date et heure au format français", () => {
    expect(formatFrenchDateTime("2027-01-04T14:30")).toBe("04/01/2027 14:30");
  });
});

describe("parseFrenchDateTime", () => {
  it("lit 04/01/2027 14:30 comme le 4 janvier à 14 h 30", () => {
    expect(parseFrenchDateTime("04/01/2027 14:30")).toBe("2027-01-04T14:30");
  });
});

describe("frenchDatePickerMonth", () => {
  it("affiche janvier 2027 en français, semaine à partir du lundi", () => {
    const month = frenchDatePickerMonth(2027, 0);
    expect(month.label).toBe("Janvier 2027");
    expect(month.weekdays).toEqual(["L", "M", "M", "J", "V", "S", "D"]);
    expect(month.days[0]).toEqual({
      iso: "2026-12-28",
      day: 28,
      inMonth: false,
    });
    expect(month.days.find((cell) => cell.iso === "2027-01-04")).toEqual({
      iso: "2027-01-04",
      day: 4,
      inMonth: true,
    });
  });
});
