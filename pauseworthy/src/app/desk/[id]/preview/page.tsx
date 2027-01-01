import { notFound } from "next/navigation";
import { ReportView } from "@/components/ReportView";
import { readLead } from "@/lib/leads";
import { getStore } from "@/lib/store";
import { onlyInside } from "../../inside";

export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  await onlyInside();
  const l = await readLead(getStore(), (await params).id);
  if (!l) notFound();
  return <ReportView company={l.company} report={l.report} video={`/desk/video?id=${l.id}`}><p>This is where they can ask to talk.</p></ReportView>;
}
