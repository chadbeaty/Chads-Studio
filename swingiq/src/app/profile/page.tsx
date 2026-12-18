"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountPanel } from "@/components/AccountPanel";
import { HittingProfile } from "@/components/HittingProfile";
import { PlayerForm } from "@/components/PlayerForm";
import { usePlayers } from "@/components/PlayerProvider";
import { Button, PageTitle, Panel, Segmented, SectionTitle, Toggle } from "@/components/ui";
import { voice, voiceRank, type VoiceFrequency } from "@/live/voice";
import { speak } from "@/native/speak";
import { db } from "@/lib/store/db";
import { toCsv, validationRows } from "@/lib/validation";
import type { Player } from "@/lib/store/types";

export default function ProfilePage() {
  const { ready, players, player, settings, updateSettings, savePlayer, removePlayer, setActive, refresh } = usePlayers();
  // Deletes ask first, in the page (not a browser pop-up), and say what happened after.
  const [ask, setAsk] = useState<{ kind: "player"; id: string; name: string } | { kind: "wipe" } | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Player | "new" | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [usage, setUsage] = useState<{ usedMB: number; quotaMB: number } | null>(null);

  useEffect(() => {
    const load = () => setVoices(voice.voices());
    load();
    if (voice.supported()) window.speechSynthesis.addEventListener("voiceschanged", load);
    db.usage().then(setUsage).catch(() => {});
    return () => {
      if (voice.supported()) window.speechSynthesis.removeEventListener("voiceschanged", load);
    };
  }, []);

  if (!ready) return null;

  async function exportData() {
    const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), players: [] as unknown[] };
    for (const p of players) {
      const sessions = await db.sessions(p.id);
      const swings = (await db.swingsForPlayer(p.id)).map((s) => ({ ...s, pose: undefined }));
      const bats = (await db.bats(p.id)).map((b) => ({ ...b, photo: undefined }));
      (out.players as unknown[]).push({ player: p, bats, sessions, swings });
    }
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gapper-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /** Gapper's readings next to typed-in radar / sensor readings, for accuracy testing (scripts/validation-report.mjs). */
  async function exportValidation() {
    const rows = [];
    for (const p of players) {
      rows.push(...validationRows(await db.swingsForPlayer(p.id), await db.sessions(p.id), await db.bats(p.id)));
    }
    const blob = new Blob([toCsv(rows)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gapper-accuracy-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  async function confirmDelete() {
    if (!ask) return;
    setBusy(true);
    try {
      if (ask.kind === "player") {
        await removePlayer(ask.id);
        setDone(`Deleted ${ask.name} and all their swings.`);
      } else {
        await db.wipe();
        await refresh();
        setDone("Done. Every hitter, session, swing and video on this device is deleted.");
      }
    } catch {
      setDone("Couldn't delete that. Nothing was changed. Try again.");
    } finally {
      setBusy(false);
      setAsk(null);
    }
  }

  function deleteConfirm(kind: "player" | "wipe") {
    if (!ask || ask.kind !== kind) return null;
    const text =
      ask.kind === "player"
        ? `Delete ${ask.name} and all their swings, sessions and videos on this device? This can't be undone.`
        : "Delete every hitter, session, swing and video on this device? This can't be undone.";
    return (
      <div role="alertdialog" aria-label="Confirm delete" className="mt-3 rounded-xl border border-stitch/50 bg-stitch-wash px-4 py-3">
        <p className="text-[14px] text-chalk">{text}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button variant="danger" onClick={confirmDelete} disabled={busy}>{busy ? "Deleting…" : "Yes, delete"}</Button>
          <Button variant="ghost" onClick={() => setAsk(null)} disabled={busy}>Cancel</Button>
        </div>
      </div>
    );
  }

  const doneNote = done && (
    <p role="status" className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-optic/40 bg-night-3 px-4 py-3 text-[14px] text-chalk">
      <span>
        {done}
        {players.length === 0 && (
          <>
            {" "}
            {/* "/" is the landing page once no hitter is left: a full page load. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="font-semibold text-optic underline">Start over</a>
          </>
        )}
      </span>
      <button type="button" onClick={() => setDone(null)} className="text-chalk-3 hover:text-chalk" aria-label="Dismiss">✕</button>
    </p>
  );

  return (
    <div className="animate-rise pb-8">
      <PageTitle title="My Hitting Profile" pillar="improve" />

      {player && <HittingProfile key={player.id} player={player} />}

      <h2 className="display mb-1 mt-14 text-[1.7rem] text-chalk md:text-[2rem]">Settings</h2>
      <SectionTitle right={<button type="button" onClick={() => setEditing("new")} className="text-sm text-optic">Add hitter</button>}>Hitters</SectionTitle>
      <p className="-mt-1 mb-3 text-[13px] text-chalk-3">Share a phone with a teammate or your hitting partner? Each of you gets your own hitter, swings and stats.</p>
      {done && !done.startsWith("Done.") && doneNote}
      {editing === "new" && (
        <Panel className="mb-3 p-4">
          <PlayerForm
            onSave={async (p) => {
              await savePlayer(p);
              await setActive(p.id);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        </Panel>
      )}
      <Panel>
        <ul className="divide-y divide-line">
          {players.map((p) => (
            <li key={p.id} className="px-4 py-3">
              {editing !== "new" && editing?.id === p.id ? (
                <PlayerForm
                  initial={p}
                  onSave={async (np) => {
                    await savePlayer(np);
                    setEditing(null);
                  }}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <button type="button" onClick={() => setActive(p.id)} className="min-w-0 text-left" aria-pressed={player?.id === p.id}>
                    <span className="block text-[15px] text-chalk">
                      {p.name} {player?.id === p.id && <span className="ml-1 rounded-md bg-optic px-1.5 py-0.5 text-[11px] font-bold text-optic-ink">Active</span>}
                    </span>
                    <span className="block text-[13px] text-chalk-3">
                      {p.hand === "R" ? "Right-handed" : "Left-handed"} · {Math.floor(p.heightIn / 12)}&apos;{Math.round(p.heightIn % 12)}&quot;
                    </span>
                  </button>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditing(p)} className="min-h-10 rounded-lg border border-line px-3 text-sm text-chalk-2">Edit</button>
                    <button
                      type="button"
                      onClick={() => {
                        setDone(null);
                        setAsk({ kind: "player", id: p.id, name: p.name });
                      }}
                      className="min-h-10 rounded-lg border border-line px-3 text-sm text-stitch"
                      aria-label={`Delete ${p.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
              {ask?.kind === "player" && ask.id === p.id && deleteConfirm("player")}
            </li>
          ))}
          {players.length === 0 && <li className="px-4 py-4 text-sm text-chalk-3">No hitters yet.</li>}
        </ul>
      </Panel>

      {player && (
        <>
          <SectionTitle>My bats</SectionTitle>
          <Link href="/bats" className="flex items-center justify-between rounded-2xl border border-line bg-night-2 px-4 py-4 hover:bg-night-3">
            <span>
              <span className="block text-[15px] text-chalk">Bat DNA</span>
              <span className="block text-[13px] text-chalk-3">Add bats with length, weight and balance, and see how you swing each one.</span>
            </span>
            <span className="text-chalk-3" aria-hidden="true">›</span>
          </Link>
        </>
      )}

      <SectionTitle>Voice coaching</SectionTitle>
      <Panel className="divide-y divide-line px-4">
        <Toggle id="v-on" checked={settings.voiceOn} onChange={(v) => updateSettings({ voiceOn: v })} label="Voice cues" hint="A two-to-five word tip after a swing." />
        <Toggle id="v-quiet" checked={settings.quiet} onChange={(v) => updateSettings({ quiet: v })} label="Quiet mode" hint="No sound at all. Results only on screen." />
        <div className="py-3">
          <span className="mb-2 block text-[15px]">How often</span>
          <Segmented<VoiceFrequency>
            label="Voice frequency"
            value={settings.voiceFrequency}
            onChange={(v) => updateSettings({ voiceFrequency: v })}
            options={[
              { value: "every", label: "Every swing" },
              { value: "fixes", label: "Only fixes" },
              { value: "every3", label: "Every 3rd" },
            ]}
          />
        </div>
        <div className="flex items-center justify-between gap-3 py-3">
          <label htmlFor="voice" className="text-[15px]">Voice</label>
          <select
            id="voice"
            value={settings.voiceURI ?? ""}
            onChange={(e) => updateSettings({ voiceURI: e.target.value || null })}
            className="min-h-10 max-w-[60%] rounded-lg border border-line bg-night-3 px-2 text-sm"
          >
            <option value="">Most natural (auto)</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>{v.name}{voiceRank(v) >= 45 ? " ★" : ""}</option>
            ))}
          </select>
        </div>
        <div className="py-3">
          <Button variant="ghost" onClick={() => speak("Nice swing. Your hands stayed up that time.", { voiceOn: true, quiet: false, voiceURI: settings.voiceURI })} disabled={!voice.supported()}>
            Test voice
          </Button>
          <p className="mt-2 text-[13px] text-chalk-3">
            Sounds robotic? Your phone only comes with a basic voice. On iPhone, open Settings › Accessibility › Spoken Content (Read &amp; Speak on newer iPhones) › Voices › English, and download an Enhanced or Premium voice like Ava, Zoe, Evan or Nathan. Gapper switches to the best one on its own.
          </p>
        </div>
      </Panel>

      <SectionTitle>Session settings</SectionTitle>
      <Panel className="divide-y divide-line px-4">
        <Toggle id="mic" checked={settings.micOn} onChange={(v) => updateSettings({ micOn: v })} label="Listen for contact" hint="Hears bat-on-ball through the mic. Audio is never saved or sent." />
        <Toggle id="clips" checked={settings.keepClips} onChange={(v) => updateSettings({ keepClips: v })} label="Save swing video" hint="Off saves space: you keep the tracking and numbers, not the frames." />
        <div className="py-3">
          <span className="mb-1 block text-[15px]">Tracking</span>
          <span className="mb-2 block text-[13px] text-chalk-3">Accurate is steadier on fast hands. Fast suits older phones.</span>
          <Segmented
            label="Tracking model"
            value={settings.modelQuality}
            onChange={(v) => updateSettings({ modelQuality: v })}
            options={[
              { value: "full", label: "Accurate" },
              { value: "lite", label: "Fast" },
            ]}
          />
        </div>
      </Panel>

      <div id="account" className="scroll-mt-4">
        <SectionTitle>Account</SectionTitle>
        <AccountPanel />
      </div>

      <SectionTitle>Your data</SectionTitle>
      <Panel className="space-y-4 p-4">
        <p className="text-[14px] text-chalk-2">
          Everything is stored on this device{usage ? ` (${usage.usedMB.toFixed(0)} MB used)` : ""}. You own it: export it or delete it any time.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={exportData} disabled={players.length === 0}>Export my data</Button>
          <Button variant="ghost" onClick={exportValidation} disabled={players.length === 0}>Export for accuracy testing (CSV)</Button>
          <Button variant="danger" onClick={() => { setDone(null); setAsk({ kind: "wipe" }); }}>Delete everything on this device</Button>
        </div>
        {deleteConfirm("wipe")}
        {ask === null && done?.startsWith("Done.") && doneNote}
      </Panel>

      <div className="mt-10 space-y-2 text-[13px] text-chalk-3">
        <p>
          <Link href="/how-it-works" className="underline">How Gapper measures</Link> · <Link href="/guide" className="underline">Camera setup guide</Link> · <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </div>
    </div>
  );
}
