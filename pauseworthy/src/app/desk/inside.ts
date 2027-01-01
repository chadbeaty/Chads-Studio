import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, sessionOk } from "@/lib/session";

export const signedIn = async () => sessionOk((await cookies()).get(COOKIE)?.value);
/** For every desk page except the one with the password box. */
export async function onlyInside() {
  if (!(await signedIn())) redirect("/desk");
}
export const when = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone: "America/Chicago", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
