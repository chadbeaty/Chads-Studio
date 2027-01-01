import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ReportView } from "@/components/ReportView";
import { readLead } from "@/lib/leads";
import { readShared } from "@/lib/report";
import { getStore } from "@/lib/store";
import { Talk } from "./Talk";

// Only the copy made for sharing is read here. The one thing taken from our own record is whether they already asked to talk.
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ token: string }> };
const find = cache(async (token: string) => readShared(getStore(), token));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shared = await find((await params).token);
  return { title: shared ? `Competitor ads, for ${shared.company}` : "Page not found", description: "A private report.", robots: { index: false, follow: false, noarchive: true } };
}

export default async function PrivateReport({ params }: Props) {
  const { token } = await params;
  const shared = await find(token);
  if (!shared) notFound();
  const asked = Boolean((await readLead(getStore(), shared.id))?.wantsToTalk);
  return <ReportView company={shared.company} report={shared.report} video={`/for/${token}/video`}><Talk token={token} asked={asked} /></ReportView>;
}
