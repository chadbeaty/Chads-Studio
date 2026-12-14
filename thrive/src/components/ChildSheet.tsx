"use client";

import { useState } from "react";
import { INTERESTS, type Interest } from "@/content/types";
import { Sheet } from "@/components/Sheet";
import { isValidDate, localToday } from "@/lib/age";
import type { Child } from "@/lib/model";
import { addChild, removeChild, resetHidden, updateChild } from "@/lib/store";

/** Add or edit a child: first name, birthday and (optional) what they're into. */
export function ChildSheet({ child, onClose, onAdded }: { child: Child | null; onClose: () => void; onAdded?: (c: Child) => void }) {
  const [name, setName] = useState(child?.name ?? "");
  const [dob, setDob] = useState(child?.dob ?? "");
  const [interests, setInterests] = useState<Interest[]>((child?.interests ?? []) as Interest[]);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const today = localToday();
  const valid = name.trim().length > 0 && isValidDate(dob) && dob <= today && dob >= "2007-01-01";

  return (
    <Sheet open title={child ? `Edit ${child.name}` : "Add a child"} onClose={onClose}>
      <label className="block">
        <span className="font-medium">First name or nickname</span>
        <input className="field mt-1.5" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} autoComplete="off" />
      </label>
      <label className="mt-4 block">
        <span className="font-medium">Birthday</span>
        <input type="date" className="field mt-1.5" value={dob} max={today} onChange={(e) => setDob(e.target.value)} />
      </label>
      <fieldset className="mt-4">
        <legend className="font-medium">Into lately (optional)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <button key={i} type="button" aria-pressed={interests.includes(i)} className="chip capitalize" onClick={() => setInterests((x) => (x.includes(i) ? x.filter((y) => y !== i) : [...x, i]))}>
              {i}
            </button>
          ))}
        </div>
      </fieldset>
      <button
        className="btn btn-trim mt-6 w-full"
        disabled={!valid}
        onClick={() => {
          if (child) updateChild(child.id, { name: name.trim(), dob, interests });
          else onAdded?.(addChild({ name: name.trim(), dob, interests }));
          onClose();
        }}
      >
        Save
      </button>
      {child && (
        <div className="mt-5 border-t border-rule pt-4">
          <button className="link-quiet tap -ml-2" onClick={() => resetHidden(child.id)}>
            Bring back activities we hid
          </button>
          {confirmRemove ? (
            <div className="mt-3">
              <p className="text-[0.95rem]">Remove {child.name} and their history? This can&apos;t be undone.</p>
              <button
                className="btn mt-2 bg-[#9c3524] text-paper"
                onClick={() => {
                  removeChild(child.id);
                  onClose();
                }}
              >
                Remove {child.name}
              </button>
            </div>
          ) : (
            <button className="link-quiet tap -ml-2 block text-[#9c3524]" onClick={() => setConfirmRemove(true)}>
              Remove {child.name}
            </button>
          )}
        </div>
      )}
    </Sheet>
  );
}
