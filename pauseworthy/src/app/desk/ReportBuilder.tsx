"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Report } from "@/lib/report";
import { saveReport, startSharing, stopSharing } from "./actions";

const BLANK_AD = { brand: "", line: "", idea: "", started: "", link: "" };
const BLANK_IDEA = { opening: "", shot: "", ask: "", why: "" };
const IDEAS = ["First idea", "Second idea", "Third idea"];

type Props = { id: string; start: Report; today: string; toFix: string[]; live: string; maxAds: number; part: number; maxParts: number };

export function ReportBuilder({ id, start, today, toFix, live, maxAds, part, maxParts }: Props) {
  const router = useRouter();
  const [r, setR] = useState({
    ...start,
    checked: start.checked || today,
    ads: [...start.ads, ...Array.from({ length: Math.max(0, 3 - start.ads.length) }, () => BLANK_AD)],
    ideas: IDEAS.map((_, i) => start.ideas[i] ?? BLANK_IDEA),
  });
  const [seen, setSeen] = useState(start.seen.join("\n"));
  const [changed, setChanged] = useState(false);
  const [left, setLeft] = useState(toFix);
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const set = (next: Partial<typeof r>) => {
    setR((was) => ({ ...was, ...next }));
    setChanged(true);
    setSaid("");
  };
  const setAd = (n: number, bit: Partial<typeof BLANK_AD>) => set({ ads: r.ads.map((a, i) => (i === n ? { ...a, ...bit } : a)) });
  const setIdea = (n: number, bit: Partial<typeof BLANK_IDEA>) => set({ ideas: r.ideas.map((a, i) => (i === n ? { ...a, ...bit } : a)) });

  const run = async (work: () => Promise<string>) => {
    setBusy(true);
    try {
      setSaid(await work());
    } catch {
      setSaid("That didn't work. Check your connection and try again. What you typed is still here.");
    } finally {
      setBusy(false);
    }
  };
  const store = async () => {
    const res = await saveReport(id, JSON.stringify({ ...r, seen: seen.split("\n") }));
    setLeft(res.missing);
    setChanged(false);
    return res;
  };
  const save = () =>
    run(async () => {
      const res = await store();
      if (live) return res.live ? "Saved. The private page is updated." : "Saved here. The private page still shows the last finished version.";
      return "Saved.";
    });
  const begin = () =>
    run(async () => {
      const res = await store();
      if (res.missing.length) return "Saved, but it isn't ready to share yet.";
      await startSharing(id);
      return "It's ready. The private link is below.";
    });
  const end = () =>
    run(async () => {
      await stopSharing(id);
      return "The old link doesn't work anymore.";
    });
  const upload = () =>
    run(async () => {
      const f = file.current?.files?.[0];
      if (!f) return "Pick a video first.";
      const count = Math.ceil(f.size / part);
      if (count > maxParts) return `That's too big. Keep it under ${Math.floor((part * maxParts) / 1_000_000)} MB. A 30-second ad at 1080p usually is.`;
      if (changed) await store();
      for (let n = 0; n < count; n++) {
        setSaid(`Uploading, ${Math.round((n / count) * 100)}%`);
        const res = await fetch(`/desk/video?id=${id}&n=${n}`, { method: "PUT", body: f.slice(n * part, (n + 1) * part) });
        if (!res.ok) return res.status === 415 ? "That file isn't an MP4 or WebM video." : "The upload stopped. Try again.";
      }
      await fetch(`/desk/video?id=${id}&size=${f.size}`, { method: "POST" });
      router.refresh();
      return live ? "The video's in, and it's on the private page." : "The video's in.";
    });
  const dropVideo = () =>
    run(async () => {
      await fetch(`/desk/video?id=${id}`, { method: "DELETE" });
      router.refresh();
      return "The video's gone.";
    });

  const ideas = [...new Set(r.ads.map((a) => a.idea).filter(Boolean))];
  return (
    <div className="form builder">
      <p className="short"><label htmlFor="checked">The day you checked their ads</label><input id="checked" type="date" value={r.checked} max={today} onChange={(e) => set({ checked: e.target.value })} /></p>
      <p><label htmlFor="intro">A line or two to open with <small>optional</small></label><textarea id="intro" rows={2} maxLength={600} value={r.intro} onChange={(e) => set({ intro: e.target.value })} /></p>

      <fieldset>
        <legend>Their ads, longest running first if you can</legend>
        <datalist id="ideas">{ideas.map((i) => <option key={i} value={i} />)}</datalist>
        {r.ads.map((a, n) => (
          <div className="ad-row" key={n} role="group" aria-label={`Ad ${n + 1}`}>
            <label>Brand<input value={a.brand} maxLength={80} onChange={(e) => setAd(n, { brand: e.target.value })} /></label>
            <label className="wide">What it opens with<input value={a.line} maxLength={140} onChange={(e) => setAd(n, { line: e.target.value })} /></label>
            <label>The idea behind it<input value={a.idea} maxLength={60} list="ideas" onChange={(e) => setAd(n, { idea: e.target.value })} /></label>
            <label>Started running<input type="date" value={a.started} max={today} onChange={(e) => setAd(n, { started: e.target.value })} /></label>
            <label className="wide">Link to the ad<input value={a.link} maxLength={600} inputMode="url" placeholder="https://" onChange={(e) => setAd(n, { link: e.target.value })} /></label>
            <button type="button" className="link" onClick={() => set({ ads: r.ads.filter((_, i) => i !== n) })}>Remove</button>
          </div>
        ))}
        {r.ads.length < maxAds && <button type="button" className="button line" onClick={() => set({ ads: [...r.ads, BLANK_AD] })}>Add another ad</button>}
      </fieldset>

      <p><label htmlFor="seen">What you noticed <small>one per line, up to five</small></label><textarea id="seen" rows={4} value={seen} onChange={(e) => { setSeen(e.target.value); set({}); }} /></p>
      <p><label htmlFor="gap">The gap <small>what nobody&apos;s saying</small></label><textarea id="gap" rows={2} maxLength={400} value={r.gap} onChange={(e) => set({ gap: e.target.value })} /></p>

      {r.ideas.map((x, n) => (
        <fieldset key={n} className="idea">
          <legend>{IDEAS[n]}</legend>
          <label>Opening line<input value={x.opening} maxLength={140} onChange={(e) => setIdea(n, { opening: e.target.value })} /></label>
          <label>The shot<textarea rows={2} value={x.shot} maxLength={400} onChange={(e) => setIdea(n, { shot: e.target.value })} /></label>
          <label>The ask<input value={x.ask} maxLength={140} onChange={(e) => setIdea(n, { ask: e.target.value })} /></label>
          <label>Why it could work<textarea rows={2} value={x.why} maxLength={400} onChange={(e) => setIdea(n, { why: e.target.value })} /></label>
        </fieldset>
      ))}

      <fieldset>
        <legend>Sample video <small>only for the best prospects</small></legend>
        {start.video ? (
          <p>There&apos;s a video on this report. <button type="button" className="link" onClick={dropVideo} disabled={busy}>Remove it</button></p>
        ) : (
          <div className="upload"><label htmlFor="video" className="sr">Video file</label><input id="video" ref={file} type="file" accept="video/mp4,video/webm,video/quicktime" /><button type="button" className="button line" onClick={upload} disabled={busy}>Upload</button></div>
        )}
        <label>A note under the video <small>optional. If anyone in it was made with AI, say so here</small><input value={r.videoNote} maxLength={300} onChange={(e) => set({ videoNote: e.target.value })} /></label>
      </fieldset>

      {left.length > 0 && (
        <div className="left"><p><strong>Before you can share it:</strong></p><ul>{left.map((x) => <li key={x}>{x}</li>)}</ul></div>
      )}
      <div className="ctas">
        <button type="button" className="button" onClick={save} disabled={busy}>{live ? "Save and update the private page" : "Save"}</button>
        <a className="button line" href={`/desk/${id}/preview`} target="_blank">Preview the saved version</a>
        {live ? <button type="button" className="link" onClick={end} disabled={busy}>Turn the link off</button> : <button type="button" className="button line" onClick={begin} disabled={busy}>Make the private link</button>}
      </div>
      <p role="status" className="said">{said || (changed ? "You have changes that aren't saved." : "")}</p>
    </div>
  );
}
