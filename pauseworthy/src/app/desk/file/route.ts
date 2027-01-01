import { cookies } from "next/headers";
import { COOKIE, sessionOk } from "@/lib/session";
import { getStore, safeKey } from "@/lib/store";

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key") ?? "";
  const found = sessionOk((await cookies()).get(COOKIE)?.value) && key.startsWith("files/") && safeKey(key) ? await getStore().get(key) : null;
  if (!found) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(found.body), {
    headers: {
      "Content-Type": found.type,
      "Content-Disposition": `${found.type.startsWith("image/") ? "inline" : "attachment"}; filename="${key.split("/").pop()}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
