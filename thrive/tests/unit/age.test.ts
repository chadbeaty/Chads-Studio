import { describe, expect, it } from "vitest";
import { ageOn, formatAge, isValidDate, addDays, daysBetween } from "@/lib/age";

describe("age", () => {
  it("counts whole months by the calendar", () => {
    expect(ageOn("2023-03-15", "2026-03-14").totalMonths).toBe(35);
    expect(ageOn("2023-03-15", "2026-03-15").totalMonths).toBe(36);
    expect(ageOn("2023-03-15", "2026-03-15")).toMatchObject({ years: 3, months: 0, days: 0 });
  });

  it("handles month-end birthdays (born on the 31st)", () => {
    expect(ageOn("2024-01-31", "2024-02-29").totalMonths).toBe(1); // leap year: last day of Feb counts
    expect(ageOn("2024-01-31", "2024-02-28").totalMonths).toBe(0);
    expect(ageOn("2023-01-31", "2023-02-28").totalMonths).toBe(1);
    expect(ageOn("2024-01-31", "2024-04-30").totalMonths).toBe(3);
  });

  it("handles leap-day birthdays", () => {
    expect(ageOn("2020-02-29", "2021-02-28")).toMatchObject({ years: 1, months: 0 });
    expect(ageOn("2020-02-29", "2024-02-29")).toMatchObject({ years: 4, months: 0, days: 0 });
  });

  it("counts days within the month and across years", () => {
    expect(ageOn("2023-12-20", "2024-01-05")).toMatchObject({ totalMonths: 0, days: 16, totalDays: 16 });
    expect(ageOn("2022-06-10", "2026-12-14")).toMatchObject({ years: 4, months: 6, days: 4 });
  });

  it("formats like a pediatrician", () => {
    expect(formatAge(ageOn("2026-12-01", "2026-12-14"))).toBe("1 week");
    expect(formatAge(ageOn("2025-06-14", "2026-12-14"))).toBe("18 months");
    expect(formatAge(ageOn("2023-08-14", "2026-12-14"))).toBe("3 years, 4 months");
    expect(formatAge(ageOn("2022-12-14", "2026-12-14"))).toBe("4 years");
    expect(formatAge(ageOn("2027-01-01", "2026-12-14"))).toBe("Not born yet");
  });

  it("validates dates", () => {
    expect(isValidDate("2023-02-29")).toBe(false);
    expect(isValidDate("2024-02-29")).toBe(true);
    expect(isValidDate("2024-13-01")).toBe(false);
    expect(isValidDate("24-1-1")).toBe(false);
  });

  it("adds and subtracts days", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(daysBetween("2026-12-01", "2026-12-14")).toBe(13);
  });
});
