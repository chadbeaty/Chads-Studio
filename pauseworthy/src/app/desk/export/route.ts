import { cookies } from "next/headers";
import { readLeads, toCsv } from "@/lib/leads";
import { COOKIE, sessionOk } from "@/lib/session";
import { getStore } from "@/lib/store";

export async function GET() {
  if (!sessionOk((await cookies()).get(COOKIE)?.value)) return new Response("Not found", { status: 404 });
  const { leads } = await readLeads(getStore(), 5000);
  return new Response(toCsv(leads), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="pauseworthy-leads-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "private, no-store" },
  });
}
