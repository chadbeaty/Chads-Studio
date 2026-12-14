/*
  Exact age from a date of birth. Calendar-based (not days/30), so a child born on the 31st turns a month older on
  the last day of shorter months, the way people count. All dates are local calendar dates ("YYYY-MM-DD").
*/

export type Age = { years: number; months: number; totalMonths: number; days: number; totalDays: number };

function parse(d: string): { y: number; m: number; day: number } {
  const [y, m, day] = d.split("-").map(Number);
  return { y, m, day };
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate(); // m is 1-based here
}

export function isValidDate(d: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const { y, m, day } = parse(d);
  return m >= 1 && m <= 12 && day >= 1 && day <= daysInMonth(y, m);
}

export function ageOn(dob: string, today: string): Age {
  const b = parse(dob);
  const t = parse(today);
  let months = (t.y - b.y) * 12 + (t.m - b.m);
  // The birthday "day" this month, clamped to the month's length (born Jan 31 → Feb 28/29).
  const anniversaryDay = Math.min(b.day, daysInMonth(t.y, t.m));
  let days: number;
  if (t.day >= anniversaryDay) {
    days = t.day - anniversaryDay;
  } else {
    months -= 1;
    const pm = t.m === 1 ? 12 : t.m - 1;
    const py = t.m === 1 ? t.y - 1 : t.y;
    const prevAnniversary = Math.min(b.day, daysInMonth(py, pm));
    days = daysInMonth(py, pm) - prevAnniversary + t.day;
  }
  const totalDays = Math.round((Date.UTC(t.y, t.m - 1, t.day) - Date.UTC(b.y, b.m - 1, b.day)) / 86_400_000);
  return { years: Math.floor(months / 12), months: months % 12, totalMonths: months, days, totalDays };
}

/** "2 years, 4 months", "18 months", "3 weeks". Under 2 years we speak in months, like pediatricians do. */
export function formatAge(a: Age): string {
  if (a.totalDays < 0) return "Not born yet";
  if (a.totalMonths < 1) {
    const w = Math.floor(a.totalDays / 7);
    return w < 1 ? `${a.totalDays} day${a.totalDays === 1 ? "" : "s"}` : `${w} week${w === 1 ? "" : "s"}`;
  }
  if (a.totalMonths < 24) return `${a.totalMonths} month${a.totalMonths === 1 ? "" : "s"}`;
  const y = `${a.years} year${a.years === 1 ? "" : "s"}`;
  return a.months ? `${y}, ${a.months} month${a.months === 1 ? "" : "s"}` : y;
}

/** Today's local date as YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(date: string, n: number): string {
  const { y, m, day } = parse(date);
  const d = new Date(Date.UTC(y, m - 1, day + n));
  return d.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string): number {
  const pa = parse(a);
  const pb = parse(b);
  return Math.round((Date.UTC(pb.y, pb.m - 1, pb.day) - Date.UTC(pa.y, pa.m - 1, pa.day)) / 86_400_000);
}
