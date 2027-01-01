"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { sendWantsToTalk } from "@/lib/email";
import { ahead, readLead, updateLead } from "@/lib/leads";
import { allow, visitor } from "@/lib/limit";
import { readShared } from "@/lib/report";
import { getStore } from "@/lib/store";

export async function talk(token: string): Promise<"yes" | "no"> {
  if (!allow(`talk:${visitor(await headers())}`, 5, 10 * 60_000)) return "no";
  try {
    const store = getStore();
    const shared = await readShared(store, String(token));
    const lead = shared && (await readLead(store, shared.id));
    if (!lead) return "no";
    if (!lead.wantsToTalk) {
      await updateLead(store, lead.id, { wantsToTalk: new Date().toISOString(), status: ahead(lead.status, "Talking") });
      after(() => sendWantsToTalk(lead.company, lead.id));
    }
    return "yes";
  } catch (e) {
    console.error("Could not save the request to talk:", e instanceof Error ? e.message : e);
    return "no";
  }
}
