import { readLead, updateLead } from "@/lib/leads";
import { MAX_PARTS, PART, missing, partKey, serveVideo, share, videoType, type Report } from "@/lib/report";
import { getStore, type Store } from "@/lib/store";
import { signedIn } from "../inside";

const no = (status: number) => new Response(null, { status });

/** Everything here is for the signed-in owner only. */
async function start(req: Request) {
  const q = new URL(req.url).searchParams;
  const lead = (await signedIn()) ? await readLead(getStore(), q.get("id") ?? "") : null;
  return lead && { lead, q, store: getStore() };
}

/** Sets or clears the video, on the private page too if there is one. */
async function put(store: Store, id: string, report: Report) {
  const lead = await updateLead(store, id, { report });
  if (lead?.token && !missing(report).length) await share(store, lead);
}

/** Takes one piece of a video. */
export async function PUT(req: Request) {
  const s = await start(req);
  if (!s) return no(404);
  const n = Number(s.q.get("n"));
  const body = Buffer.from(await req.arrayBuffer());
  if (!Number.isInteger(n) || n < 0 || n >= MAX_PARTS || !body.length || body.length > PART) return no(413);
  if (n === 0 && !videoType(body)) return no(415);
  await s.store.put(partKey(s.lead.id, n), body, "application/octet-stream");
  return no(204);
}

/** Every piece is in. Adds the video to the report. */
export async function POST(req: Request) {
  const s = await start(req);
  if (!s) return no(404);
  const size = Number(s.q.get("size"));
  const count = Math.ceil(size / PART);
  const first = await s.store.get(partKey(s.lead.id, 0));
  const type = first && videoType(first.body);
  const have = new Set(await s.store.list(`files/${s.lead.id}/sample-`));
  const parts = Array.from({ length: count }, (_, n) => (n < count - 1 ? PART : size - PART * (count - 1)));
  if (!type || !(size > 0) || count > MAX_PARTS || parts.some((_, n) => !have.has(partKey(s.lead.id, n)))) return no(422);
  await s.store.remove([...have].filter((k) => !parts.some((_, n) => k === partKey(s.lead.id, n))));
  await put(s.store, s.lead.id, { ...s.lead.report, video: { parts, type } });
  return no(204);
}

export async function DELETE(req: Request) {
  const s = await start(req);
  if (!s) return no(404);
  await put(s.store, s.lead.id, { ...s.lead.report, video: null });
  await s.store.remove(await s.store.list(`files/${s.lead.id}/sample-`));
  return no(204);
}

export async function GET(req: Request) {
  const s = await start(req);
  return s?.lead.report.video ? serveVideo(s.store, s.lead.id, s.lead.report.video, req.headers.get("range")) : no(404);
}
