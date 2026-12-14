"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INTERESTS, type Interest } from "@/content/types";
import { ageOn, formatAge, isValidDate, localToday } from "@/lib/age";
import { addChild, giveConsent, setPrefs, track, useStore, activeChildren } from "@/lib/store";

/*
  Onboarding: three short screens, no questionnaire. (1) what Thrive is and the privacy promise,
  (2) a first name and birthday, (3) how much time you have. Interests are optional, one tap each.
*/

const MINUTES = [10, 15, 20, 30] as const;

export default function Welcome() {
  const router = useRouter();
  const hasKids = useStore((s) => activeChildren(s).length > 0);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [interests, setInterests] = useState<Interest[]>([]);
  const [minutes, setMinutes] = useState<(typeof MINUTES)[number]>(15);
  const today = localToday();
  const validDob = isValidDate(dob) && dob <= today && ageOn(dob, today).years < 19;
  const age = validDob ? ageOn(dob, today) : null;
  const outsideLaunch = age && (age.totalMonths < 24 || age.totalMonths > 71);

  function finish() {
    giveConsent();
    addChild({ name, dob, interests });
    setPrefs({ minutes });
    track("onboarding_done", { minutes, interests: interests.length });
    router.replace("/");
  }

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-xl flex-col px-6 pb-8">
      <div className="flex items-center gap-2 pt-4">
        <span aria-hidden className="trim inline-block h-7 w-[8px] rounded-[1px]" />
        <span className="font-serif text-[1.2rem] font-semibold">Thrive</span>
        <span className="t-meta ml-auto" aria-live="polite">
          {step + 1} of 3
        </span>
      </div>

      {step === 0 && (
        <section className="flex flex-1 flex-col pt-10">
          <h1 className="t-display text-[2.3rem]">One good thing to do together, every day.</h1>
          <p className="mt-4 text-[1.08rem] text-lead">
            Each morning Thrive picks one to three short activities for your child&apos;s exact age. About 15 minutes. Clear steps, and an honest note on the research behind each one.
          </p>
          <ul className="trim-edge mt-8 space-y-5 text-[0.98rem]">
            <li className="notch">
              <span className="t-hand block text-[1.05rem] text-trim">Research, honestly</span>
              <span>Built on research from sources like the Harvard Center on the Developing Child, the CDC and the AAP. We show how strong the evidence is, including when it&apos;s thin.</span>
            </li>
            <li className="notch">
              <span className="t-hand block text-[1.05rem] text-trim">No scorekeeping</span>
              <span>No scores, no comparisons, no streaks. Miss a day and nothing is lost.</span>
            </li>
            <li className="notch">
              <span className="t-hand block text-[1.05rem] text-trim">Private</span>
              <span>Private by default: just a first name and birthday, kept on this phone. No photos, no ads, no tracking.</span>
            </li>
          </ul>
          <div className="mt-auto pt-10">
            <button className="btn btn-trim w-full" onClick={() => setStep(1)}>
              Let&apos;s start
            </button>
            {hasKids && (
              <button className="btn mt-2 w-full text-lead" onClick={() => router.replace("/")}>
                Back to today
              </button>
            )}
            <p className="t-meta mt-4 text-center">
              Thrive is a guide for families, not a medical or diagnostic tool.{" "}
              <a href="/privacy" className="underline">
                Privacy
              </a>
            </p>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="flex flex-1 flex-col pt-10">
          <h1 className="t-title">Who are we growing with?</h1>
          <p className="mt-2 text-lead">A first name or nickname is all we need. You can add brothers and sisters next.</p>
          <label className="mt-8 block">
            <span className="mb-1.5 block text-[0.92rem] font-medium">First name or nickname</span>
            <input className="field" value={name} maxLength={24} autoComplete="off" onChange={(e) => setName(e.target.value)} placeholder="e.g. Maya" />
          </label>
          <label className="mt-5 block">
            <span className="mb-1.5 block text-[0.92rem] font-medium">Birthday</span>
            <input className="field" type="date" value={dob} max={today} onChange={(e) => setDob(e.target.value)} />
            <span className="t-meta mt-1.5 block" aria-live="polite">
              {age ? `${formatAge(age)} today.` : "Used only to work out their age to the month."}
            </span>
          </label>
          {outsideLaunch && (
            <p className="mt-4 rounded-[10px] border border-rule bg-paper p-3 text-[0.95rem]">
              Our activities start at 2 years and go up to 5 right now. You&apos;ll still get the roadmap for {name || "your child"}&apos;s age, and activities will appear as the library grows.
            </p>
          )}
          <fieldset className="mt-7">
            <legend className="mb-2 text-[0.92rem] font-medium">
              Things they love <span className="font-normal text-lead">(optional)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i}
                  type="button"
                  className="chip capitalize"
                  aria-pressed={interests.includes(i)}
                  onClick={() => setInterests((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i]))}
                >
                  {i}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-auto flex gap-3 pt-10">
            <button className="btn btn-quiet" onClick={() => setStep(0)}>
              Back
            </button>
            <button className="btn btn-trim flex-1" disabled={!name.trim() || !validDob} aria-disabled={!name.trim() || !validDob} onClick={() => setStep(2)} style={{ opacity: !name.trim() || !validDob ? 0.45 : 1 }}>
              Next
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="flex flex-1 flex-col pt-10">
          <h1 className="t-title">How much time most days?</h1>
          <p className="mt-2 text-lead">Short and done beats long and skipped. You can change this any time.</p>
          <div className="mt-8 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Minutes per day">
            {MINUTES.map((m) => (
              <button key={m} role="radio" aria-checked={minutes === m} onClick={() => setMinutes(m)} className={`sheet flex h-20 flex-col items-center justify-center ${minutes === m ? "border-graphite! outline-2 outline-graphite" : ""}`}>
                <span className="font-serif text-[1.6rem] font-semibold leading-none">{m}</span>
                <span className="t-meta">minutes{m === 15 ? " · suggested" : ""}</span>
              </button>
            ))}
          </div>
          <p className="t-meta mt-8">
            By continuing, you confirm you&apos;re this child&apos;s parent or legal guardian. Their details stay on this phone unless you later choose to sign in and share with a co-parent.
          </p>
          <div className="mt-auto flex gap-3 pt-10">
            <button className="btn btn-quiet" onClick={() => setStep(1)}>
              Back
            </button>
            <button className="btn btn-trim flex-1" onClick={finish}>
              See today&apos;s plan
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
