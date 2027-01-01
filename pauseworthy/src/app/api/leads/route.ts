import { NextResponse, after } from "next/server";
import { sendEmails } from "@/lib/email";
import { MAX_FILES, MAX_TOTAL, TooMany, fieldErrors, leadSchema, saveLead, sniff } from "@/lib/leads";
import { allow, visitor } from "@/lib/limit";
import { getStore } from "@/lib/store";

export const runtime = "nodejs";

/** Answers the form's own script with data, and a browser with scripts switched off with a plain page. */
function answer(req: Request, status: number, body: { errors?: Record<string, string>; problem?: string }) {
  if (req.headers.get("accept")?.includes("application/json")) return NextResponse.json(body, { status });
  if (status === 200) return NextResponse.redirect(new URL("/free-ad-concepts/sent", req.url), 303);
  const list = [...Object.values(body.errors ?? {}), body.problem].filter(Boolean).map((m) => `<li>${String(m).replace(/[<&]/g, "")}</li>`).join("");
  return new NextResponse(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>One more thing</title><body style="font:18px/1.5 sans-serif;max-width:34em;margin:3em auto;padding:0 1em"><h1>One more thing</h1><ul>${list}</ul><p>Use your browser's back button. What you typed is still there.</p>`, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

export async function POST(req: Request) {
  if (!allow(`lead:${visitor(req.headers)}`, 6, 10 * 60_000)) return answer(req, 429, { problem: "That's a lot of tries in a row. Give it ten minutes and send it again." });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_TOTAL + 200_000) return answer(req, 413, { errors: { files: "That's too big to send here. Paste a link to it above instead." } });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return answer(req, 400, { problem: "That didn't come through right. Please try again." });
  }
  const text = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string" && v !== ""));
  // Missing boxes should read like empty ones, so the messages make sense.
  const parsed = leadSchema.safeParse({ name: "", email: "", company: "", sells: "", ...text });
  const errors = parsed.success ? {} : fieldErrors(parsed.error);

  const files = form.getAll("files").filter((f): f is File => typeof f !== "string" && f.size > 0);
  const bodies = files.length <= MAX_FILES ? await Promise.all(files.map(async (f) => ({ name: f.name, body: Buffer.from(await f.arrayBuffer()) }))) : [];
  if (files.length > MAX_FILES) errors.files = "Three files is the most we can take here.";
  else if (bodies.reduce((n, b) => n + b.body.length, 0) > MAX_TOTAL) errors.files = "That's too big to send here. Paste a link to it above instead.";
  else if (bodies.some((b) => !sniff(b.body))) errors.files = "We can open JPG, PNG, WebP, HEIC and PDF files. One of those was something else.";
  if (!parsed.success || Object.keys(errors).length) return answer(req, 422, { errors });

  try {
    const lead = await saveLead(getStore(), parsed.data, bodies);
    after(() => sendEmails(lead));
    return answer(req, 200, {});
  } catch (e) {
    console.error("Enquiry not saved:", e instanceof Error ? e.message : e);
    return answer(req, 503, { problem: e instanceof TooMany ? "We've had more of these today than we can read. Please try again tomorrow." : "We couldn't save that just now, and it's on our end. What you typed is still here. Try again in a few minutes." });
  }
}
