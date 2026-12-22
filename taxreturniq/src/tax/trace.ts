import { toDollar, type Cents } from "./money";

/** One line of the return and where it came from. */
export interface Line {
  id: string;
  value: Cents;
  label: string;
  how?: string;
  /** Other line ids, "doc:<id>.<box>" or "answer:<key>". */
  from: string[];
  rule?: string;
}

export interface Flag {
  id: string;
  /** block: this app can't finish the return. review: a person should check it. info: good to know. */
  level: "block" | "review" | "info";
  title: string;
  detail: string;
}

export class Ledger {
  readonly lines = new Map<string, Line>();
  readonly texts = new Map<string, string>();
  readonly flags: Flag[] = [];
  readonly forms = new Set<string>();

  /** Stores a line rounded to whole dollars, the way the IRS form asks for it. */
  set(id: string, value: Cents, label: string, from: string[] = [], opts: { how?: string; rule?: string } = {}): Cents {
    const v = toDollar(value);
    this.lines.set(id, { id, value: v, label, from, ...opts });
    return v;
  }
  get(id: string): Cents {
    return this.lines.get(id)?.value ?? 0;
  }
  add(...ids: string[]): Cents {
    return ids.reduce((a, i) => a + this.get(i), 0);
  }
  text(id: string, value: string | number) {
    this.texts.set(id, String(value));
  }
  flag(level: Flag["level"], id: string, title: string, detail: string) {
    if (!this.flags.some((f) => f.id === id)) this.flags.push({ id, level, title, detail });
  }
}
