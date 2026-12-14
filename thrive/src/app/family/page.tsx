"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { INTERESTS, type Interest } from "@/content/types";
import { Shell } from "@/components/Shell";
import { Sheet } from "@/components/Sheet";
import { ageOn, formatAge, isValidDate, localToday } from "@/lib/age";
import { createInvite, currentEmail, deleteAccount, familyMembers, signOut } from "@/lib/account";
import { MATERIAL_TAGS, type Child } from "@/lib/model";
import { PRICES, entitlements } from "@/lib/plan";
import { cloudEnabled } from "@/lib/supabase/client";
import { activeChildren, addChild, answerSurvey, eraseEverything, exportData, removeChild, resetHidden, setPrefs, updateChild, useStore } from "@/lib/store";

const MATERIAL_NAME: Record<(typeof MATERIAL_TAGS)[number], string> = {
  "paper-crayons": "Paper and crayons",
  books: "Picture books",
  ball: "A ball",
  kitchen: "Kitchen helping",
  outdoors: "Outdoor space",
  music: "Music player",
  blocks: "Blocks",
  toys: "Small toys",
  water: "Water play",
  "dice-cards": "Dice or cards",
  coins: "Coins",
  laundry: "Laundry to sort",
};

export default function Family() {
  const kids = useStore(activeChildren);
  const prefs = useStore((s) => s.prefs);
  const survey = useStore((s) => s.survey);
  const [editing, setEditing] = useState<Child | "new" | null>(null);
  const [confirmErase, setConfirmErase] = useState(false);
  const ent = entitlements();
  const router = useRouter();
  if (!kids || !prefs) return <Shell>{null}</Shell>;

  return (
    <Shell>
      <h1 className="t-display pt-4">Family</h1>

      <section className="mt-6" aria-labelledby="kids">
        <h2 id="kids" className="t-section">
          Children
        </h2>
        <ul className="mt-3 divide-y divide-rule border-y border-rule">
          {kids.map((k) => (
            <li key={k.id} className={`pencil-${k.pencil} flex items-center justify-between gap-3 py-3`}>
              <span>
                <span className="t-hand text-pencil text-[1.3rem] leading-none">{k.name}</span>
                <span className="t-meta ml-3">{formatAge(ageOn(k.dob, localToday()))}</span>
              </span>
              <button className="link-quiet tap" onClick={() => setEditing(k)}>
                Edit
              </button>
            </li>
          ))}
        </ul>
        {kids.length < ent.maxChildren ? (
          <button className="link-quiet tap mt-2 -ml-2" onClick={() => setEditing("new")}>
            + Add a child
          </button>
        ) : (
          <p className="t-meta mt-2">Free covers one child. Family Plus adds the rest of the family.</p>
        )}
      </section>

      <section className="mt-9" aria-labelledby="time">
        <h2 id="time" className="t-section">
          Time each day
        </h2>
        <p className="t-meta mt-1">Per child. Plans stay inside this, give or take a few minutes.</p>
        <div className="mt-3 flex gap-2" role="radiogroup" aria-label="Minutes a day">
          {([10, 15, 20, 30] as const).map((m) => (
            <button key={m} role="radio" aria-checked={prefs.minutes === m} className="chip" onClick={() => setPrefs({ minutes: m })}>
              {m} min
            </button>
          ))}
        </div>
      </section>

      <section id="materials" className="mt-9 scroll-mt-20" aria-labelledby="mat">
        <h2 id="mat" className="t-section">
          Things we don&apos;t have
        </h2>
        <p className="t-meta mt-1">Tap anything you can&apos;t use right now. We&apos;ll leave out activities that need it.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {MATERIAL_TAGS.map((m) => {
            const off = prefs.missing.includes(m);
            return (
              <button
                key={m}
                aria-pressed={off}
                className={`chip ${off ? "line-through decoration-1" : ""}`}
                onClick={() => setPrefs({ missing: off ? prefs.missing.filter((x) => x !== m) : [...prefs.missing, m] })}
              >
                {MATERIAL_NAME[m]}
              </button>
            );
          })}
        </div>
      </section>

      {cloudEnabled ? <Account /> : <LocalOnly />}

      <section className="mt-9" aria-labelledby="plan">
        <h2 id="plan" className="t-section">
          Your plan
        </h2>
        {ent.beta ? (
          <p className="mt-2">
            You&apos;re in the early-family beta, so everything is open: every child, the full library and roadmap. Later, Thrive will have a free version and Family Plus at {PRICES.monthly}/month or {PRICES.yearly}/year.
          </p>
        ) : (
          <p className="mt-2">Free: one child and one activity a day. Family Plus: {PRICES.monthly}/month or {PRICES.yearly}/year.</p>
        )}
        {ent.beta && (
          <div className="sheet mt-4 p-4">
            <p className="font-semibold">Quick question for beta families</p>
            {survey?.wouldPay ? (
              <p className="mt-1 text-lead">Thanks. You said “{survey.wouldPay}”. You can change it below.</p>
            ) : (
              <p className="mt-1 text-lead">
                If Thrive cost {PRICES.monthly}/month after the beta, would you keep it?
              </p>
            )}
            <div className="mt-3 flex gap-2">
              {(["yes", "maybe", "no"] as const).map((v) => (
                <button key={v} aria-pressed={survey?.wouldPay === v} className="chip capitalize" onClick={() => answerSurvey(v)}>
                  {v === "yes" ? "Yes" : v === "maybe" ? "Maybe" : "No"}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mt-9" aria-labelledby="about">
        <h2 id="about" className="t-section">
          About Thrive
        </h2>
        <ul className="mt-2 divide-y divide-rule border-y border-rule">
          {[
            ["/research", "How we choose activities"],
            ["/privacy", "Privacy and your data"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="tap flex items-center justify-between py-3">
                {label}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-dust" aria-hidden>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
        <p className="t-meta mt-4">Thrive is a parenting guide, not medical advice and not a screening or diagnostic tool. If you have concerns about your child&apos;s development, talk with your pediatrician.</p>
      </section>

      <section className="mt-9 border-t border-rule pt-5" aria-labelledby="data">
        <h2 id="data" className="t-section">
          Your data
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn btn-quiet border border-rule" onClick={download}>
            Download a copy
          </button>
          <button className="btn btn-quiet border border-rule text-[#9c3524]" onClick={() => setConfirmErase(true)}>
            Erase everything on this phone
          </button>
        </div>
      </section>

      {editing && <ChildSheet child={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {confirmErase && (
        <Sheet open title="Erase everything?" onClose={() => setConfirmErase(false)}>
          <p>This deletes your children&apos;s profiles and history from this phone. It can&apos;t be undone. {cloudEnabled ? "To delete your family account too, use Delete account above." : ""}</p>
          <div className="mt-5 flex gap-2">
            <button
              className="btn flex-1 bg-[#9c3524] text-paper"
              onClick={() => {
                eraseEverything();
                router.replace("/welcome");
              }}
            >
              Erase
            </button>
            <button className="btn btn-quiet flex-1 border border-rule" onClick={() => setConfirmErase(false)}>
              Keep it
            </button>
          </div>
        </Sheet>
      )}
    </Shell>
  );
}

function download() {
  const blob = new Blob([exportData()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `thrive-${localToday()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function LocalOnly() {
  return (
    <section className="mt-9" aria-labelledby="sharing">
      <h2 id="sharing" className="t-section">
        Sharing with a partner
      </h2>
      <p className="mt-2 text-lead">Right now everything stays on this phone. Family accounts, so two parents can share one plan, are switched on later in the beta.</p>
    </section>
  );
}

function Account() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [members, setMembers] = useState<{ email: string; role: string }[]>([]);
  const [invite, setInvite] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    void currentEmail().then(async (e) => {
      setEmail(e);
      if (e) setMembers(await familyMembers());
    });
  }, []);

  return (
    <section className="mt-9" aria-labelledby="sharing">
      <h2 id="sharing" className="t-section">
        Sharing with a partner
      </h2>
      {email === undefined ? null : email === null ? (
        <>
          <p className="mt-2 text-lead">Sign in to keep your family&apos;s plan in step across two phones. Optional, and the app works fully without it.</p>
          <Link href="/signin" className="btn btn-trim mt-3">
            Sign in or create an account
          </Link>
        </>
      ) : (
        <>
          <p className="mt-2">
            Signed in as <span className="font-semibold">{email}</span>.
          </p>
          {members.length > 0 && (
            <ul className="mt-2 text-[0.97rem] text-lead">
              {members.map((m) => (
                <li key={m.email}>
                  {m.email} · {m.role === "owner" ? "parent (started the family)" : "parent"}
                </li>
              ))}
            </ul>
          )}
          {members.length < 2 && (
            <div className="mt-4">
              {invite ? (
                <div className="sheet p-4">
                  <p className="font-semibold">Send this link to your partner</p>
                  <p className="t-meta mt-1">It works once and expires in 7 days.</p>
                  <input readOnly value={invite} className="field mt-3 text-[0.85rem]" onFocus={(e) => e.currentTarget.select()} />
                  <button
                    className="btn btn-quiet mt-2 border border-rule"
                    onClick={async () => {
                      if (navigator.share) await navigator.share({ title: "Join our family on Thrive", url: invite }).catch(() => {});
                      else await navigator.clipboard.writeText(invite);
                    }}
                  >
                    Share link
                  </button>
                </div>
              ) : (
                <button
                  className="btn btn-trim"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    const link = await createInvite();
                    setBusy(false);
                    if (link) setInvite(link);
                    else setMsg("Couldn't make an invite right now. Try again in a moment.");
                  }}
                >
                  Invite your partner
                </button>
              )}
            </div>
          )}
          {msg && <p className="mt-2 text-[0.95rem] text-[#9c3524]">{msg}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="btn btn-quiet border border-rule"
              onClick={async () => {
                await signOut();
                setEmail(null);
              }}
            >
              Sign out
            </button>
            <button className="btn btn-quiet border border-rule text-[#9c3524]" onClick={() => setConfirmDelete(true)}>
              Delete account
            </button>
          </div>
        </>
      )}
      {confirmDelete && (
        <Sheet open title="Delete your account?" onClose={() => setConfirmDelete(false)}>
          <p>
            This removes your account. If you&apos;re the last parent in the family, the family&apos;s cloud copy (children and history) is deleted too. What&apos;s on this phone stays until you erase it.
          </p>
          <button
            className="btn mt-5 w-full bg-[#9c3524] text-paper"
            onClick={async () => {
              const err = await deleteAccount();
              setConfirmDelete(false);
              if (err) setMsg(err);
              else setEmail(null);
            }}
          >
            Delete account
          </button>
        </Sheet>
      )}
    </section>
  );
}

function ChildSheet({ child, onClose }: { child: Child | null; onClose: () => void }) {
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
          else addChild({ name: name.trim(), dob, interests });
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
