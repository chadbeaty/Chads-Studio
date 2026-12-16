"use client";
import { useCallback, useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui";
import type { Scenario } from "@/engine/types";
import { api, useMe } from "@/lib/account";
import { cloudEnabled } from "@/lib/supabase/client";

type Tab = "overview" | "queue" | "reports" | "players" | "content" | "daily";

interface Overview {
  role: string;
  analytics: Record<string, number | { cohort: number; returned: number } | Record<string, number>> | null;
  pendingSubmissions: number;
  openReports: number;
  recent: { action: string; target_type: string; target_id: string; note: string | null; created_at: string }[];
  ai: { enabled: boolean; monthToDateUsd: number };
}

const pct = (r?: { cohort: number; returned: number }) => (r && r.cohort ? `${Math.round((100 * r.returned) / r.cohort)}% of ${r.cohort}` : "not enough data yet");

export default function Admin() {
  const { me, ready } = useMe();
  const [tab, setTab] = useState<Tab>("overview");
  const staff = me && (me.role === "admin" || me.role === "moderator");
  const admin = me?.role === "admin";

  if (!cloudEnabled)
    return (
      <Shell>
        <div className="pt-8">
          <h1 className="display text-3xl font-bold italic">The newsroom</h1>
          <p className="mt-2 text-paper-2">The admin tools switch on once the online database is connected.</p>
        </div>
      </Shell>
    );
  if (!ready) return <Shell>{null}</Shell>;
  if (!staff)
    return (
      <Shell>
        <div className="pt-8">
          <h1 className="display text-3xl font-bold italic">Staff only</h1>
          <p className="mt-2 text-paper-2">{me ? "Your account doesn't have newsroom access." : "Sign in with a staff account."}</p>
          {!me && (
            <Button href="/signin" className="mt-4">
              Sign in
            </Button>
          )}
        </div>
      </Shell>
    );

  const tabs: [Tab, string, boolean][] = [
    ["overview", "Overview", true],
    ["queue", "Review queue", true],
    ["reports", "Reports", true],
    ["players", "Players", true],
    ["content", "Content", admin],
    ["daily", "Daily Crisis", admin],
  ];
  return (
    <Shell>
      <div className="pt-6 pb-12">
        <div className="kicker">THE NEWSROOM · {me.role.toUpperCase()}</div>
        <h1 className="display mt-1 text-[2.2rem] leading-none font-extrabold italic">Admin</h1>
        <div className="scroll-x -mx-4 mt-4 flex gap-1.5 px-4" role="tablist">
          {tabs
            .filter((t) => t[2])
            .map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-10 shrink-0 rounded-full border px-3.5 text-[0.85rem] font-semibold ${tab === id ? "border-paper bg-paper text-ink" : "border-line text-paper-2"}`}>
                {label}
              </button>
            ))}
        </div>
        <div className="mt-5">
          {tab === "overview" && <OverviewTab />}
          {tab === "queue" && <QueueTab />}
          {tab === "reports" && <ReportsTab />}
          {tab === "players" && <PlayersTab admin={admin} />}
          {tab === "content" && admin && <ContentTab />}
          {tab === "daily" && admin && <DailyTab />}
        </div>
      </div>
    </Shell>
  );
}

function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    void api<T>(path).then((r) => (r.ok ? (setData(r.data), setError(null)) : setError(r.error)));
  }, [path]);
  useEffect(load, [load]);
  return { data, error, reload: load };
}

const post = (path: string, payload: unknown) => api<{ ok?: boolean; problems?: string[] }>(path, { method: "POST", body: JSON.stringify(payload) });

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between border-b border-line py-1.5 text-[0.92rem]">
      <span className="text-paper-2">{k}</span>
      <span className="font-semibold tabular-nums">{v}</span>
    </div>
  );
}

function OverviewTab() {
  const { data, error } = useLoad<Overview>("/api/admin/overview");
  if (error) return <p className="text-tally">{error}</p>;
  if (!data) return <p className="text-dim">Loading…</p>;
  const a = data.analytics ?? {};
  const n = (k: string) => (typeof a[k] === "number" ? (a[k] as number).toLocaleString() : "—");
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 gap-2">
        <div className="rounded-[6px] border border-line p-3">
          <div className="label">Waiting for review</div>
          <div className="text-2xl font-bold">{data.pendingSubmissions}</div>
        </div>
        <div className="rounded-[6px] border border-line p-3">
          <div className="label">Open reports</div>
          <div className="text-2xl font-bold">{data.openReports}</div>
        </div>
      </section>
      <section>
        <h2 className="label">Player journey (all time)</h2>
        <Row k="Visitors" v={n("visitors")} />
        <Row k="Started a first game" v={n("firstGameStarted")} />
        <Row k="Finished a first game" v={n("firstGameCompleted")} />
        <Row k="Finished a second game" v={n("secondGame")} />
        <Row k="Played a Daily Crisis" v={n("daily")} />
        <Row k="Replays" v={n("replays")} />
        <Row k="Shares" v={n("shares")} />
        <Row k="Sign-ups" v={n("signups")} />
        <Row k="Scenarios sent" v={n("creations")} />
        <Row k="Came back next day (D1)" v={pct(a.d1 as { cohort: number; returned: number })} />
        <Row k="Came back on day 7 (D7)" v={pct(a.d7 as { cohort: number; returned: number })} />
        <Row k="Came back on day 30 (D30)" v={pct(a.d30 as { cohort: number; returned: number })} />
        <Row k="Server-checked games" v={n("runs")} />
        <Row k="Accounts" v={n("players")} />
      </section>
      <section>
        <h2 className="label">AI cost</h2>
        <p className="text-[0.92rem] text-paper-2">AI is off. Nothing in the game calls a paid AI service, so this month&apos;s AI cost is $0.00.</p>
      </section>
      <section>
        <h2 className="label">Recent staff actions</h2>
        {data.recent.length === 0 ? (
          <p className="text-[0.9rem] text-dim">None yet.</p>
        ) : (
          <ul className="text-[0.85rem]">
            {data.recent.map((r, i) => (
              <li key={i} className="border-b border-line py-1.5">
                <span className="text-dim">{r.created_at.slice(0, 16).replace("T", " ")}</span> · {r.action} · {r.target_type} {r.target_id.slice(0, 12)}
                {r.note ? ` · ${r.note}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

interface Sub {
  id: string;
  title: string;
  scenario: Scenario;
  status: string;
  created_at: string;
}

function QueueTab() {
  const { data, error, reload } = useLoad<{ submissions: Sub[] }>("/api/admin/submissions");
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  if (error) return <p className="text-tally">{error}</p>;
  if (!data) return <p className="text-dim">Loading…</p>;
  if (!data.submissions.length) return <p className="text-paper-2">Nothing waiting. Nice.</p>;
  const act = async (id: string, action: "approve" | "reject") => {
    const r = await post("/api/admin/submissions", { id, action, note: note || undefined });
    setMsg(r.ok ? (action === "approve" ? "Published." : "Rejected.") : `${r.error}`);
    setNote("");
    setOpen(null);
    reload();
  };
  return (
    <div className="space-y-3">
      {msg && <p className="text-sm text-paper-2">{msg}</p>}
      {data.submissions.map((s) => (
        <article key={s.id} className="rounded-[6px] border border-line p-3">
          <button className="block w-full text-left" onClick={() => setOpen(open === s.id ? null : s.id)}>
            <div className="display text-lg font-bold">{s.title}</div>
            <div className="text-[0.75rem] text-dim">
              {s.scenario.mode} · sent {s.created_at.slice(0, 10)} · tap to {open === s.id ? "close" : "read"}
            </div>
          </button>
          {open === s.id && !("theories" in s.scenario) && (
            <div className="mt-3 space-y-3 text-[0.88rem]">
              <p className="italic">{s.scenario.tagline}</p>
              <p className="whitespace-pre-line text-paper-2">{s.scenario.hook}</p>
              {s.scenario.rounds.map((r, i) => (
                <div key={r.id} className="rounded-[4px] bg-soot p-2">
                  <b>
                    {i + 1}. {r.beats[0].headline}
                  </b>
                  <p className="text-paper-2">{r.beats[0].body}</p>
                  <ul className="mt-1 list-disc pl-5">
                    {r.beats[0].choices.map((c) => (
                      <li key={c.id}>
                        <b>{c.label}</b>: {c.detail} → {c.result}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {s.scenario.endings.map((e) => (
                <p key={e.id}>
                  <b>{e.splash}</b> {e.body}
                </p>
              ))}
              <textarea className="field" placeholder="Note to the author (optional; shown if rejected)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => act(s.id, "approve")} tone="brass">
                  Approve and publish
                </Button>
                <Button onClick={() => act(s.id, "reject")} tone="ghost">
                  Reject
                </Button>
              </div>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function ReportsTab() {
  const { data, error, reload } = useLoad<{ reports: { id: string; target_type: string; target_id: string; reason: string; created_at: string }[] }>("/api/admin/reports");
  if (error) return <p className="text-tally">{error}</p>;
  if (!data) return <p className="text-dim">Loading…</p>;
  if (!data.reports.length) return <p className="text-paper-2">No open reports.</p>;
  const act = async (id: string, action: "dismiss" | "remove") => {
    await post("/api/admin/reports", { id, action });
    reload();
  };
  return (
    <ul className="space-y-2">
      {data.reports.map((r) => (
        <li key={r.id} className="rounded-[6px] border border-line p-3 text-[0.9rem]">
          <div className="text-[0.75rem] text-dim">
            {r.target_type} · {r.target_id} · {r.created_at.slice(0, 10)}
          </div>
          <p className="mt-1">{r.reason}</p>
          <div className="mt-2 flex gap-2">
            <Button tone="ghost" onClick={() => act(r.id, "remove")}>
              Take it down
            </Button>
            <Button tone="ghost" onClick={() => act(r.id, "dismiss")}>
              Dismiss
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function PlayersTab({ admin }: { admin: boolean }) {
  const [q, setQ] = useState("");
  const { data, error, reload } = useLoad<{ users: { id: string; handle: string | null; role: string; suspended: boolean; created_at: string }[] }>(`/api/admin/users?q=${encodeURIComponent(q)}`);
  const [msg, setMsg] = useState<string | null>(null);
  const act = async (id: string, action: "suspend" | "unsuspend" | "role", role?: string) => {
    const note = action === "suspend" ? (prompt("Reason for the suspension (kept in the audit log)") ?? undefined) : undefined;
    const r = await post("/api/admin/users", { id, action, role, note });
    setMsg(r.ok ? "Done." : r.error);
    reload();
  };
  return (
    <div>
      <input className="field" placeholder="Search by leaderboard name" value={q} onChange={(e) => setQ(e.target.value)} />
      {msg && <p className="mt-2 text-sm text-paper-2">{msg}</p>}
      {error && <p className="mt-2 text-tally">{error}</p>}
      <ul className="mt-3 space-y-2">
        {data?.users.map((u) => (
          <li key={u.id} className="rounded-[6px] border border-line p-3 text-[0.9rem]">
            <div className="flex justify-between">
              <b>{u.handle ?? "(no name)"}</b>
              <span className="text-dim">
                {u.role}
                {u.suspended ? " · suspended" : ""}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button tone="ghost" onClick={() => act(u.id, u.suspended ? "unsuspend" : "suspend")}>
                {u.suspended ? "Lift suspension" : "Suspend"}
              </Button>
              {admin &&
                (["player", "moderator", "admin"] as const)
                  .filter((r) => r !== u.role)
                  .map((r) => (
                    <Button key={r} tone="ghost" onClick={() => confirm(`Make this account a ${r}?`) && act(u.id, "role", r)}>
                      Make {r}
                    </Button>
                  ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface ScenarioRow {
  id: string;
  title: string;
  mode: string;
  builtIn: boolean;
  status: string;
  overridden: boolean;
  source?: string;
  data: Scenario;
}

function ContentTab() {
  const { data, error, reload } = useLoad<{ scenarios: ScenarioRow[] }>("/api/admin/scenarios");
  const [edit, setEdit] = useState<{ id: string; text: string } | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  if (error) return <p className="text-tally">{error}</p>;
  if (!data) return <p className="text-dim">Loading…</p>;

  const save = async (status: "draft" | "published") => {
    if (!edit) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(edit.text);
    } catch {
      setProblems(["That isn't valid JSON."]);
      return;
    }
    const r = await post("/api/admin/scenarios", { action: "save", id: edit.id, data: parsed, status });
    if (r.ok) {
      setMsg(status === "published" ? "Saved and live." : "Saved as a draft.");
      setProblems([]);
      setEdit(null);
      reload();
    } else setProblems([r.error]);
  };
  const act = async (id: string, action: "hide" | "publish" | "revert") => {
    const r = await post("/api/admin/scenarios", { action, id });
    setMsg(r.ok ? "Done." : r.error);
    reload();
  };

  if (edit)
    return (
      <div>
        <p className="text-[0.88rem] text-paper-2">
          Editing <b>{edit.id}</b>. Change the text, numbers, choices, effects or endings, then save. The same checks as the built-in scenarios run before anything goes live. Characters and the Daily Crisis have their own tabs.
        </p>
        <textarea className="field mt-3 !min-h-[60vh] font-[family-name:var(--font-courier)] text-[0.78rem]" value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} spellCheck={false} />
        {problems.length > 0 && (
          <ul className="mt-2 list-disc pl-5 text-[0.85rem] text-amber">
            {problems.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        )}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Button tone="brass" onClick={() => save("published")}>
            Save live
          </Button>
          <Button tone="ghost" onClick={() => save("draft")}>
            Save draft
          </Button>
          <Button tone="ghost" onClick={() => setEdit(null)}>
            Cancel
          </Button>
        </div>
      </div>
    );

  return (
    <div>
      {msg && <p className="mb-2 text-sm text-paper-2">{msg}</p>}
      <ul className="space-y-2">
        {data.scenarios.map((s) => (
          <li key={s.id} className="rounded-[6px] border border-line p-3">
            <div className="flex items-baseline justify-between gap-2">
              <b>{s.title}</b>
              <span className="text-[0.72rem] text-dim">
                {s.mode} · {s.builtIn ? (s.overridden ? "built-in, edited" : "built-in") : (s.source ?? "admin")} · {s.status}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button tone="ghost" onClick={() => setEdit({ id: s.id, text: JSON.stringify(s.data, null, 2) })}>
                Edit
              </Button>
              {s.status === "hidden" || s.status === "draft" ? (
                <Button tone="ghost" onClick={() => act(s.id, "publish")}>
                  Publish
                </Button>
              ) : (
                <Button tone="ghost" onClick={() => act(s.id, "hide")}>
                  Unpublish
                </Button>
              )}
              {s.builtIn && s.overridden && (
                <Button tone="ghost" onClick={() => confirm("Throw away your edits and go back to the shipped version?") && act(s.id, "revert")}>
                  Revert
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <CharactersPanel />
    </div>
  );
}

function CharactersPanel() {
  const { data, reload } = useLoad<{ characters: { id: string; name: string }[] }>("/api/admin/characters");
  const [edit, setEdit] = useState<{ id: string; text: string } | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  if (!data) return null;
  return (
    <section className="mt-8">
      <h2 className="label">Characters</h2>
      {edit ? (
        <div>
          <textarea className="field !min-h-[50vh] font-[family-name:var(--font-courier)] text-[0.78rem]" value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} spellCheck={false} />
          {problems.length > 0 && <p className="mt-2 text-[0.85rem] text-amber">{problems.join(" · ")}</p>}
          <div className="mt-2 grid grid-cols-3 gap-2">
            <Button
              tone="brass"
              onClick={async () => {
                let parsed: unknown;
                try {
                  parsed = JSON.parse(edit.text);
                } catch {
                  return setProblems(["That isn't valid JSON."]);
                }
                const r = await post("/api/admin/characters", { id: edit.id, data: parsed });
                if (r.ok) {
                  setEdit(null);
                  setProblems([]);
                  reload();
                } else setProblems([r.error]);
              }}
            >
              Save
            </Button>
            <Button
              tone="ghost"
              onClick={async () => {
                await post("/api/admin/characters", { id: edit.id, revert: true });
                setEdit(null);
                reload();
              }}
            >
              Revert
            </Button>
            <Button tone="ghost" onClick={() => setEdit(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {data.characters.map((c) => (
            <Button key={c.id} tone="ghost" onClick={() => setEdit({ id: c.id, text: JSON.stringify(c, null, 2) })}>
              {c.name}
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}

function DailyTab() {
  const { data, error, reload } = useLoad<{ days: { day: string; scenario: string; character?: string; headline: string; override: boolean }[] }>("/api/admin/daily");
  const scen = useLoad<{ scenarios: ScenarioRow[] }>("/api/admin/scenarios");
  const [msg, setMsg] = useState<string | null>(null);
  if (error) return <p className="text-tally">{error}</p>;
  if (!data) return <p className="text-dim">Loading…</p>;
  const builtIns = scen.data?.scenarios.filter((s) => s.builtIn) ?? [];
  const set = async (day: string, scenario: string) => {
    const r = await post("/api/admin/daily", scenario ? { day, scenario } : { day, clear: true });
    setMsg(r.ok ? "Updated." : r.error);
    reload();
  };
  return (
    <div>
      <p className="text-[0.88rem] text-paper-2">The next two weeks. Pick a scenario to override the automatic rotation; the character is chosen automatically so everyone plays the same game. Days already played can&apos;t be changed.</p>
      {msg && <p className="mt-2 text-sm text-paper-2">{msg}</p>}
      <ul className="mt-3 space-y-2">
        {data.days.map((d) => (
          <li key={d.day} className="flex items-center justify-between gap-2 rounded-[6px] border border-line p-2.5 text-[0.88rem]">
            <span>
              <span className="tabular-nums text-dim">{d.day}</span> {d.override && <span className="text-brass">· set by hand</span>}
              <span className="block">{d.headline}</span>
            </span>
            <select className="field !w-40" value={d.override ? d.scenario : ""} onChange={(e) => set(d.day, e.target.value)} aria-label={`Scenario for ${d.day}`}>
              <option value="">Automatic</option>
              {builtIns.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}
