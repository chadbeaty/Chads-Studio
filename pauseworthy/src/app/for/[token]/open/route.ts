import { allow, visitor } from "@/lib/limit";
import { countOpen } from "@/lib/report";
import { getStore } from "@/lib/store";

/** Called by the page itself, so email scanners that only fetch the link don't count. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (allow(`open:${token}:${visitor(req.headers)}`, 1, 5 * 60_000)) await countOpen(getStore(), token).catch((e: Error) => console.error("Open not counted:", e.message));
  return new Response(null, { status: 204 });
}
