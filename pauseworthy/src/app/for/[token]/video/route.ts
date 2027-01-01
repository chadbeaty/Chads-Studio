import { readShared, serveVideo } from "@/lib/report";
import { getStore } from "@/lib/store";

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const shared = await readShared(getStore(), (await params).token);
  return shared?.report.video ? serveVideo(getStore(), shared.id, shared.report.video, req.headers.get("range")) : new Response("Not found", { status: 404 });
}
