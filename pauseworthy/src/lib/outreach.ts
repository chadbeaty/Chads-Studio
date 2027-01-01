import { SITE } from "@/content/site";
import { brandsOn, tally } from "./board";
import type { Lead } from "./leads";
import { asBoard } from "./report";

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/** A first draft of the email that goes with a report. It only says things the report itself shows. */
export function outreach(lead: Lead, url: string) {
  const board = asBoard(lead.report);
  const top = tally(board)[0];
  const brands = [...new Set(board.map((r) => r.brand))];
  const pattern = top && top.brands > 1 ? ` ${top.brands} of the ${brandsOn(board)} keep the same idea up: ${top.idea.toLowerCase()}.` : "";
  const hi = lead.name ? `Hi ${lead.name.split(" ")[0]},` : "Hi,";
  const wrote = lead.origin === "form";
  return {
    subject: wrote ? `Your competitor ad analysis, ${lead.company}` : `What ${list(brands.slice(0, 2))} keep running`,
    body: [
      hi,
      `${wrote ? "Here's the analysis you asked for. " : ""}I went through the ads ${list(brands.slice(0, 4))} ${brands.length > 1 ? "have" : "has"} live right now.${pattern}`,
      `Here's what I found, plus three ideas for ${lead.company}:\n${url}`,
      wrote ? "Any of it useful? Reply here and we'll talk it through." : "No charge, and it's yours either way. If any of it's useful, reply and we'll talk it through.",
      wrote ? SITE.name : `${SITE.name}\n[Your business mailing address]\n\nNot for you? Tell me and I won't write again.`,
    ].join("\n\n"),
  };
}
