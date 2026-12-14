"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ageOn, formatAge, isValidDate, localToday } from "@/lib/age";
import { addChild, giveConsent, track, useStore, activeChildren } from "@/lib/store";

/*
  Onboarding: two screens, about 30 seconds. (1) what Thrive is, in one line; (2) a first name and birthday.
  Everything else (interests, usual time, what you don't have) is optional and lives in My Child and Settings.
*/

export default function Welcome() {
  const router = useRouter();
  const hasKids = useStore((s) => activeChildren(s).length > 0);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const today = localToday();
  const validDob = isValidDate(dob) && dob <= today && ageOn(dob, today).years < 19;
  const age = validDob ? ageOn(dob, today) : null;
  const outsideLaunch = age && (age.totalMonths < 24 || age.totalMonths > 71);
  const ready = name.trim().length > 0 && validDob;

  function finish() {
    if (!ready) return;
    giveConsent();
    addChild({ name: name.trim(), dob });
    track("onboarding_done", {});
    router.replace("/");
  }

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-xl flex-col px-6 pb-8">
      <div className="flex items-center gap-2 pt-4">
        <span aria-hidden className="trim inline-block h-7 w-[8px] rounded-[1px]" />
        <span className="font-serif text-[1.2rem] font-semibold">Thrive</span>
      </div>

      {step === 0 && (
        <section className="flex flex-1 flex-col pt-14">
          <DoorframeMarks />
          <h1 className="t-display mt-8 text-[2.3rem]">We figure out what your child needs. You just enjoy it together.</h1>
          <p className="mt-4 text-[1.1rem] text-lead">One easy idea a day, picked for their age. No planning, no tracking, no catching up.</p>
          <div className="mt-auto pt-10">
            <button className="btn btn-trim w-full text-[1.05rem]" onClick={() => setStep(1)}>
              Let&apos;s start
            </button>
            {hasKids && (
              <button className="btn mt-2 w-full text-lead" onClick={() => router.replace("/")}>
                Back to today
              </button>
            )}
            <p className="t-meta mt-4 text-center">
              Private. No ads. Not a medical tool.{" "}
              <a href="/privacy" className="underline">
                Privacy
              </a>
            </p>
          </div>
        </section>
      )}

      {step === 1 && (
        <form
          className="flex flex-1 flex-col pt-10"
          onSubmit={(e) => {
            e.preventDefault();
            finish();
          }}
        >
          <h1 className="t-title">Who are we growing with?</h1>
          <label className="mt-8 block">
            <span className="mb-1.5 block font-medium">First name</span>
            <input className="field" value={name} maxLength={24} autoComplete="off" onChange={(e) => setName(e.target.value)} placeholder="e.g. Maya" />
          </label>
          <label className="mt-5 block">
            <span className="mb-1.5 block font-medium">Birthday</span>
            <input className="field" type="date" value={dob} max={today} onChange={(e) => setDob(e.target.value)} />
            {age && (
              <span className="t-meta mt-1.5 block" aria-live="polite">
                {formatAge(age)} today.
              </span>
            )}
          </label>
          {outsideLaunch && <p className="t-meta mt-4">Activities cover ages 2 to 5 for now. You&apos;ll still get {name.trim() || "your child"}&apos;s roadmap.</p>}
          <div className="mt-auto pt-10">
            <p className="t-meta mb-3 text-center">By continuing you confirm you&apos;re their parent or guardian.</p>
            <button className="btn btn-trim w-full text-[1.05rem]" disabled={!ready} aria-disabled={!ready} style={{ opacity: ready ? 1 : 0.45 }}>
              Show me today&apos;s idea
            </button>
            <button type="button" className="btn mt-2 w-full text-lead" onClick={() => setStep(0)}>
              Back
            </button>
          </div>
        </form>
      )}
    </main>
  );
}

/** Three pencil height marks on a strip of painted trim: the doorframe, before anything is written. */
function DoorframeMarks() {
  return (
    <svg width="120" height="96" viewBox="0 0 120 96" aria-hidden>
      <rect x="8" y="0" width="9" height="96" rx="1" fill="var(--color-trim)" />
      <rect x="8" y="0" width="2.5" height="96" fill="var(--color-trim-deep)" />
      <path d="M17 70h34" stroke="var(--color-pencil-tomato)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17 44h44" stroke="var(--color-pencil-teal)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17 20h28" stroke="var(--color-pencil-ochre)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M58 72c3-2 6 1 9-1s5 1 8-1" stroke="var(--color-pencil-tomato)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M68 46c3-2 6 1 9-1s5 1 8-1 5 1 8-1" stroke="var(--color-pencil-teal)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M52 22c3-2 6 1 9-1s5 1 8-1" stroke="var(--color-pencil-ochre)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
