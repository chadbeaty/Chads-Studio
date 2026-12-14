"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { getActivity } from "@/content/activities";
import { Seal } from "@/components/Evidence";
import { Sheet } from "@/components/Sheet";
import { localToday } from "@/lib/age";
import { hasSeal, sealCheck } from "@/lib/evidence";
import { activeChildren, addFeedback, isDoneToday, markDone, replaceActivity, undoDone, useStore } from "@/lib/store";

/** Applies the chosen child's pencil colour around server-rendered content, and renders the sticky action bar. */
export function ActivityActions(props: { activityId: string; part: "head" | "bar"; children?: React.ReactNode }) {
  return (
    <Suspense fallback={props.part === "head" ? <div>{props.children}</div> : null}>
      <Inner {...props} />
    </Suspense>
  );
}

function Inner({ activityId, part, children }: { activityId: string; part: "head" | "bar"; children?: React.ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const kids = useStore(activeChildren) ?? [];
  const child = kids.find((k) => k.id === params.get("child")) ?? kids[0];
  const today = localToday();
  const inPlan = useStore((s) => (child ? s.plans.some((p) => p.childId === child.id && p.date === today && p.ids.includes(activityId)) : false));
  const done = useStore((s) => (child ? isDoneToday(s, child.id, activityId, today) : false));
  const [open, setOpen] = useState(false);
  const feedback = useStore((s) => (child ? s.events.find((e) => !e.deleted && e.type === "done" && e.childId === child.id && e.activityId === activityId && e.date === today)?.feedback : undefined));
  const asked = typeof feedback?.enjoyed === "boolean";

  if (part === "head") return <div className={child ? `pencil-${child.pencil}` : ""}>{children}</div>;
  if (!child) return null;

  function swap(why: "swap" | "unavailable" | "hidden") {
    const next = replaceActivity(child!.id, activityId, why, today);
    setOpen(false);
    router.replace(next ? `/activity/${next}?child=${child!.id}` : "/");
  }

  return (
    <div className={`pencil-${child.pencil} fixed inset-x-0 bottom-[calc(58px+max(env(safe-area-inset-bottom),0.5rem))] z-20 border-t border-rule bg-plaster`}>
      {done ? (
        <div className="mx-auto flex min-h-[72px] max-w-xl items-center gap-3 px-5 py-3" aria-live="polite">
          {asked ? (
            <span className="flex-1 font-semibold">Saved. Thanks!</span>
          ) : (
            <>
              <span className="flex-1 font-semibold">Did {child.name} enjoy it?</span>
              <button className="chip" onClick={() => addFeedback(child.id, activityId, { enjoyed: true }, today)}>
                Yes
              </button>
              <button className="chip" onClick={() => addFeedback(child.id, activityId, { enjoyed: false }, today)}>
                Not really
              </button>
            </>
          )}
          <button className="link-quiet tap" onClick={() => undoDone(child.id, activityId, today)} aria-label="Undo, we didn't do it">
            Undo
          </button>
        </div>
      ) : (
        <div className="mx-auto flex max-w-xl items-center gap-3 px-5 py-3">
          {inPlan && (
            <button className="btn btn-quiet px-4" onClick={() => setOpen(true)}>
              Something else
            </button>
          )}
          <button className="btn btn-pencil flex-1" onClick={() => markDone(child.id, activityId)}>
            We did it{kids.length > 1 ? ` with ${child.name}` : ""}
          </button>
        </div>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title="Try something else?">
        <p className="mb-4 text-lead">No problem. Tell us why and we&apos;ll pick something that fits better.</p>
        <div className="space-y-2">
          <button className="sheet w-full p-4 text-left" onClick={() => swap("swap")}>
            <span className="block font-semibold">Just not today</span>
            <span className="t-meta">Show me something else. It may come back another day.</span>
          </button>
          <button className="sheet w-full p-4 text-left" onClick={() => swap("unavailable")}>
            <span className="block font-semibold">We can&apos;t do this right now</span>
            <span className="t-meta">Missing something, or it doesn&apos;t fit our space. We&apos;ll skip it for two months.</span>
          </button>
          <button className="sheet w-full p-4 text-left" onClick={() => swap("hidden")}>
            <span className="block font-semibold">Not for our family</span>
            <span className="t-meta">Never suggest it again. You can bring it back by editing your child on My Child.</span>
          </button>
        </div>
        <p className="t-meta mt-4">
          Missing something often?{" "}
          <Link href="/family#materials" className="underline">
            Tell us what you don&apos;t have
          </Link>
          .
        </p>
      </Sheet>
    </div>
  );
}

/** Seal status, computed on the device's date. */
export function SealLine({ activityId }: { activityId: string }) {
  const a = getActivity(activityId)!;
  const today = localToday();
  if (hasSeal(a, today))
    return (
      <p className="mt-4 flex items-center gap-2">
        <Seal /> <span className="t-meta">Approved by {sealCheck(a, today).review?.reviewer}</span>
      </p>
    );
  return (
    <p className="t-meta mt-4">
      {a.evidence.class === "strong" || a.evidence.class === "moderate"
        ? "Awaiting independent expert review for the Thrive Evidence Reviewed standard."
        : "Not eligible for the Thrive Evidence Reviewed standard: the direct evidence is too limited."}
    </p>
  );
}
