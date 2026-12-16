"use client";
import { useState } from "react";
import { api } from "@/lib/account";
import { getSave } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase/client";
import { Button } from "./ui";

/** "Report this": sends a short reason to the moderators. Hidden when online features are off. */
export function Report({ type, id, label = "Report this scenario" }: { type: "scenario" | "run" | "profile"; id: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [done, setDone] = useState<string | null>(null);
  if (!cloudEnabled) return null;
  if (done) return <p className="text-[0.82rem] text-dim">{done}</p>;
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="min-h-10 text-[0.82rem] text-dim underline underline-offset-4">
        {label}
      </button>
    );
  return (
    <form
      className="space-y-2 rounded-[6px] border border-line p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await api("/api/reports", { method: "POST", body: JSON.stringify({ targetType: type, targetId: id, reason, anon: getSave().anonId }) });
        setDone(r.ok ? "Thanks. A moderator will look at it." : r.error);
      }}
    >
      <label className="label" htmlFor={`report-${id}`}>
        What&apos;s wrong?
      </label>
      <textarea id={`report-${id}`} className="field" required minLength={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="flex gap-2">
        <Button type="submit" tone="ghost">
          Send report
        </Button>
        <Button tone="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
