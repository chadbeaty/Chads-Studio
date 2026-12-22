"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { CueLine } from "@/components/Metrics";
import { PlayerForm } from "@/components/PlayerForm";
import { usePlayers } from "@/components/PlayerProvider";
import { Button, PageTitle, Panel, SectionTitle, Segmented } from "@/components/ui";
import { ViewPicker, viewNote } from "@/components/live/ViewPicker";
import { NativeCapture } from "@/components/NativeCapture";
import { Strobe } from "@/components/viz/SwingFigures";
import { SOFTBALL_11, SOFTBALL_12 } from "@/engine/ballflight";
import type { CameraView } from "@/engine/types";
import { analyzeVideo, HIGH_SPEED_FPS, MAX_VIDEO_SECONDS, VideoFormatError, type VideoAnalysisResult } from "@/live/videoAnalyzer";
import { sessionSpeech } from "@/native/announce";
import { nativeCapture, type GapperCapturePlugin, type NativeRecording } from "@/native/capture";
import { speak } from "@/native/speak";
import { lastBat, speedSummary } from "@/lib/recordText";
import { compactPose, db, uid } from "@/lib/store/db";
import type { Bat, Session, SwingRecord } from "@/lib/store/types";

type Stage = "choose" | "camera" | "processing" | "done" | "error";
type SlowMo = "auto" | "1" | "4" | "8";
const SLOWMO: { value: SlowMo; label: string }[] = [
  { value: "auto", label: "Work it out" },
  { value: "1", label: "Normal" },
  { value: "4", label: "120 fps · 4×" },
  { value: "8", label: "240 fps · 8×" },
];

function SpeedLine({ m }: { m: SwingRecord["analysis"]["metrics"] }) {
  const text = speedSummary(m);
  return text ? <span className="mt-1 block text-[13px] text-optic">{text}</span> : null;
}

/** What a clip needs, before the file picker: accepted files, length, and a drawn example of a good frame. */
function GoodClip() {
  return (
    <div className="grid gap-4 rounded-2xl border border-line bg-night-2 p-4 sm:grid-cols-[9rem_1fr] sm:items-center">
      <svg viewBox="0 0 144 112" className="mx-auto w-full max-w-[12rem]" role="img" aria-label="A good clip: phone held sideways and still, the whole hitter in the frame from head to shoes, filmed from the side with room in front of the plate.">
        <rect x="2" y="2" width="140" height="108" rx="8" fill="var(--color-night)" stroke="var(--color-line-2)" strokeWidth="2" />
        <path d="M10 92h124" stroke="var(--color-chalk-3)" strokeOpacity="0.5" />
        <path d="M14 14h10M14 14v10M130 14h-10M130 14v10M14 98h10M14 98v-10M130 98h-10M130 98v-10" stroke="var(--color-optic)" strokeWidth="2" />
        <circle cx="58" cy="28" r="7" fill="none" stroke="var(--color-chalk)" strokeWidth="2" />
        <path d="M58 35v26M58 42l12-4 8-10M58 61l-8 15-2 14M58 61l10 13 8 16" fill="none" stroke="var(--color-chalk)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M76 90l6 0M46 90l6 0" stroke="var(--color-optic)" strokeWidth="3" strokeLinecap="round" />
        <path d="M78 28l14-16" stroke="var(--color-chalk-2)" strokeWidth="3" strokeLinecap="round" />
        <path d="M92 88h12v4l-6 4-6-4z" fill="var(--color-chalk-2)" />
      </svg>
      <div>
        <p className="head text-[15px]">What a good clip looks like</p>
        <ul className="mt-2 space-y-1.5 text-[14px] text-chalk-2">
          <li>Whole body in the picture, head to shoes, the whole swing.</li>
          <li>Phone still, on a fence or tripod, chest high, tipped slightly down.</li>
          <li>Side view gives the most numbers. Set the view above to match your clip.</li>
          <li>Short is best: one to a few swings.</li>
        </ul>
        <p className="mt-3 text-[13px] text-chalk-3">
          Files: any video your phone&apos;s camera makes (MP4 or MOV). The first {MAX_VIDEO_SECONDS} seconds get analyzed. Your video never leaves your device.
        </p>
      </div>
    </div>
  );
}

function RecordInner() {
  const { ready, player, settings, savePlayer, updateSettings } = usePlayers();
  const [stage, setStage] = useState<Stage>("choose");
  // The camera view is shared with the live session: a pick here is remembered and carries over to /live.
  const [viewPick, setViewPick] = useState<CameraView | null>(null);
  const view = viewPick ?? settings.lastView;
  const setView = (v: CameraView) => {
    setViewPick(v);
    updateSettings({ lastView: v }).catch(() => {});
  };
  // Arrived from an "Upload a video" button: the page is headed that way.
  const uploadIntent = useSearchParams().get("mode") === "upload";
  const title = uploadIntent ? "Upload a video" : "Record a swing";
  const [bats, setBats] = useState<Bat[]>([]);
  const [batId, setBatId] = useState<string>("");
  const [slowMo, setSlowMo] = useState<SlowMo>("auto");
  const [ballSize, setBallSize] = useState<"12" | "11">("12");
  const [note, setNote] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  // Frames read straight from the file are shown on the canvas; older browsers play the video instead.
  const [reader, setReader] = useState<"file" | "playback">("file");
  const [progress, setProgress] = useState({ f: 0, stage: "" });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ result: VideoAnalysisResult; swings: SwingRecord[] } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Gapper's own 240 fps camera, when running inside the iOS app.
  // (The page renders nothing until the player store is ready, so server and first client render still match.)
  const [cam] = useState<GapperCapturePlugin | null>(() => nativeCapture());

  useEffect(() => {
    if (!player) return;
    // Start on the bat used last, so nobody's speeds get worked out with the wrong length because a menu was skipped.
    Promise.all([db.bats(player.id), db.sessions(player.id)])
      .then(([bs, ss]) => {
        setBats(bs);
        setBatId((id) => id || lastBat(ss, bs));
      })
      .catch(() => setBats([]));
  }, [player]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function run(f: File, factor: number, retried = false, native: NativeRecording | null = null) {
    if (!player) return;
    setFile(f);
    setError(null);
    setSaved(null);
    if (!retried) setNote(null);
    setStage("processing");
    setProgress({ f: 0, stage: "Opening your video…" });
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const prior = (await db.swingsForPlayer(player.id)).slice(0, 5).map((s) => s.analysis.metrics);
      const result = await analyzeVideo({
        file: f,
        view,
        hand: player.hand,
        heightIn: player.heightIn,
        quality: settings.modelQuality,
        slowMo: factor,
        previous: () => prior,
        onProgress: (fr, st) => setProgress({ f: fr, stage: st }),
        signal: ac.signal,
        videoEl: videoRef.current,
        canvasEl: canvasRef.current,
        onReader: setReader,
        ball: ballSize === "11" ? SOFTBALL_11 : SOFTBALL_12,
        certification: bats.find((b) => b.id === batId)?.certification,
        batLengthIn: bats.find((b) => b.id === batId)?.lengthIn ?? null,
        capture: native?.meta ?? null,
      });
      (window as unknown as { __swingiqVideo?: unknown }).__swingiqVideo = {
        ...result.debug,
        fps: result.fps,
        coverage: result.coverage,
        timeBaseFix: result.timeBaseFix,
        reader: result.reader,
        metrics: result.swings.map((s) => ({ phases: s.analysis.phases, metrics: s.analysis.metrics, score: s.analysis.score.overall })),
      };
      if (result.slowMo !== factor && !native) {
        setSlowMo("auto");
        setNote(`That file runs at ${Math.round(result.fps)} frames a second, so no slow-motion setting was needed.`);
      }
      // The pitch's fall says the slow-motion setting was wrong: fix it and go again (once).
      if (result.timeBaseFix && !retried && !native) {
        const nf = result.slowMo * result.timeBaseFix;
        if ([1, 2, 4, 8, 16].includes(nf)) {
          setNote(nf === 1 ? "That video was normal speed, so it was re-analyzed as normal speed." : `That video was ${nf}× slow motion, so it was re-analyzed at ${nf}×.`);
          abortRef.current = null;
          return run(f, nf, true, null);
        }
      }
      const records: SwingRecord[] = [];
      if (result.swings.length) {
        const scores = result.swings.map((s) => s.analysis.score.overall).filter((x): x is number => x !== null);
        const sess: Session = {
          id: uid(),
          playerId: player.id,
          kind: "video",
          view,
          startedAt: Date.now(),
          endedAt: Date.now(),
          swingCount: result.swings.length,
          bestScore: scores.length ? Math.max(...scores) : null,
          avgScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
          cameraFps: Math.round(result.fps),
          poseFps: Math.round(result.fps * result.coverage),
          batId: batId || null,
          notes: native ? `Gapper camera · ${native.meta.format.fps} fps` : f.name ? `Video: ${f.name.slice(0, 80)}` : "",
        };
        await db.saveSession(sess);
        for (const [i, s] of result.swings.entries()) {
          const rec: SwingRecord = {
            id: uid(),
            sessionId: sess.id,
            playerId: player.id,
            n: i + 1,
            at: Date.now(),
            view,
            hand: player.hand,
            analysis: s.analysis,
            pose: compactPose(s.pose),
            frameSize: s.frameSize,
            clipFrames: settings.keepClips ? s.clip.length : 0,
            batId: batId || null,
            source: "video",
            coverage: Math.round(result.coverage * 1000) / 1000,
            slowMo: result.slowMo,
          };
          await db.saveSwing(rec);
          if (settings.keepClips && s.clip.length) await db.saveClip({ swingId: rec.id, frames: s.clip });
          records.push(rec);
        }
      }
      setSaved({ result, swings: records });
      // Filmed with Gapper's camera: the phone is on a stand facing the hitter, so read the numbers out loud.
      if (native) speak(sessionSpeech(result.swings.map((s) => s.analysis.metrics)), settings);
      setStage("done");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") {
        setStage("choose");
        return;
      }
      setError(
        e instanceof VideoFormatError
          ? `${e.message} On iPhone, try Safari, or set Settings › Camera › Formats to "Most Compatible" and record again.`
          : `Something went wrong while analyzing the video. ${e instanceof Error ? e.message : ""}`,
      );
      setStage("error");
    } finally {
      abortRef.current = null;
    }
  }

  async function onNativeDone(r: NativeRecording) {
    setStage("processing");
    setProgress({ f: 0, stage: "Opening your recording…" });
    try {
      const blob = await (await fetch(r.url)).blob();
      const f = new File([blob], `gapper-${Date.now()}.mov`, { type: blob.type || "video/quicktime" });
      await run(f, 1, false, r);
    } catch {
      setError("Couldn't open the recording from the camera.");
      setStage("error");
    }
  }

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) run(f, slowMo === "auto" ? 1 : Number(slowMo));
  }

  if (!ready) return null;

  if (!player) {
    return (
      <div className="animate-rise pb-8">
        <PageTitle title={title} pillar="record" />
        <Panel className="p-5">
          <h2 className="head mb-4 text-lg">First, who&apos;s hitting?</h2>
          <PlayerForm onSave={savePlayer} submitLabel="Save and continue" />
        </Panel>
      </div>
    );
  }

  return (
    <div className="animate-rise pb-8">
      <PageTitle
        title={title}
        pillar="record"
        sub={uploadIntent ? "Pick a clip from your camera roll. Gapper goes through it frame by frame, right on your device." : "Film it or upload it. Gapper goes through it frame by frame for the most accurate read."}
      />

      {stage === "camera" && cam && <NativeCapture plugin={cam} onDone={onNativeDone} onCancel={() => setStage("choose")} say={(t) => speak(t, settings)} />}

      {stage === "choose" && (
        <>
          {cam && (
            <button
              type="button"
              onClick={() => setStage("camera")}
              className="press mb-3 flex min-h-[5.5rem] w-full items-center gap-4 rounded-2xl bg-optic px-5 py-4 text-left text-optic-ink"
            >
              <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
                <circle cx="15" cy="15" r="11" fill="none" stroke="currentColor" strokeWidth="2.6" />
                <circle cx="15" cy="15" r="5" fill="currentColor" />
              </svg>
              <span>
                <span className="display block text-[1.35rem] leading-tight">Record at 240 fps</span>
                <span className="block text-[13px] font-semibold opacity-75">Gapper&apos;s high-speed camera · exit velo and bat speed, real speed, no slo-mo setting</span>
              </span>
            </button>
          )}
          <SectionTitle>About this clip</SectionTitle>
          <div>
            <span className="mb-2 block text-sm text-chalk-2">Where was the camera?</span>
            <ViewPicker value={view} onChange={setView} hand={player.hand} />
            <p className="mt-2 text-[13px] text-chalk-3">{viewNote(view)}</p>
          </div>

          <div className="mt-6">
            <span className="mb-2 block text-sm text-chalk-2">Was it filmed in slow motion?</span>
            <Segmented label="Slow motion" value={slowMo} onChange={setSlowMo} options={SLOWMO} />
            <p className="mt-2 text-[13px] text-chalk-3">
              Slo-mo is what unlocks exit velo and bat speed. Leave this on &ldquo;Work it out&rdquo;: Gapper reads the speed from the file, or from how the pitch falls, and asks if
              neither one settles it.
            </p>
          </div>

          <div className="mt-6">
            <span className="mb-2 block text-sm text-chalk-2">Ball</span>
            <Segmented
              label="Ball size"
              value={ballSize}
              onChange={setBallSize}
              options={[
                { value: "12", label: '12" ball' },
                { value: "11", label: '11" ball' },
              ]}
            />
          </div>

          {bats.length > 0 && (
            <div className="mt-6">
              <label htmlFor="rbat" className="mb-2 block text-sm text-chalk-2">Bat</label>
              <select id="rbat" value={batId} onChange={(e) => setBatId(e.target.value)} className="min-h-12 w-full rounded-xl border border-line-2 bg-night-2 px-3 text-[16px] text-chalk">
                <option value="">Not tracking a bat</option>
                {bats.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.brand} {b.model}
                    {b.weightOz ? ` · ${b.weightOz} oz` : ""}
                  </option>
                ))}
              </select>
              {bats.find((b) => b.id === batId) && !bats.find((b) => b.id === batId)!.lengthIn && (
                <p className="mt-2 text-[13px] text-amber">This bat has no length saved, so bat speed assumes 34&quot;. An inch off is about 3 mph. Add it under Bats.</p>
              )}
            </div>
          )}
          {bats.length === 0 && (
            <p className="mt-6 text-[13px] text-chalk-3">
              Bat speed assumes a 34&quot; bat until you <Link href="/bats" className="text-optic">add yours</Link>. An inch off is about 3 mph.
            </p>
          )}


          <SectionTitle>Before you pick a video</SectionTitle>
          <GoodClip />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label htmlFor="up-input" className="press flex min-h-[5.5rem] cursor-pointer items-center gap-4 rounded-2xl bg-optic px-5 py-4 text-optic-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_14px_34px_-18px_rgb(196_241_53/0.22)]">
              <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
                <path d="M15 20V5M9 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 19v5a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2v-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
              <span>
                <span className="display block text-[1.35rem] leading-tight">Upload a video</span>
                <span className="block text-[13px] font-semibold opacity-75">From your camera roll. Slo-mo clips also get exit velo and bat speed</span>
              </span>
            </label>
            <input id="up-input" type="file" accept="video/*" className="sr-only" onChange={onPick} aria-label="Upload a video" />
            <label htmlFor="rec-input" className="press surface flex min-h-[5.5rem] cursor-pointer items-center gap-4 rounded-2xl px-5 py-4 hover:border-chalk-3">
              <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
                <rect x="2" y="7" width="19" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2.4" />
                <path d="M21 13l7-4v12l-7-4z" fill="currentColor" />
              </svg>
              <span>
                <span className="display block text-[1.35rem] leading-tight">Record with camera</span>
                <span className="block text-[13px] text-chalk-3">Opens your phone&apos;s camera at normal speed</span>
              </span>
            </label>
            <input id="rec-input" type="file" accept="video/*" capture="environment" className="sr-only" onChange={onPick} />
          </div>

          <SectionTitle>More filming tips</SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">
          <Panel className="p-4">
            <p className="head text-[15px]">For the best read</p>
            <ul className="mt-2 space-y-1.5 text-[14px] text-chalk-2">
              <li>Whole body in the picture, head to shoes, phone held still or on a tripod.</li>
              <li>Side view, facing your chest, gives the most numbers.</li>
              <li>One to a few swings per video. Longer videos take longer to analyze.</li>
              <li>For live feedback on every swing in the cage, use <Link href="/live" className="text-optic">Live session</Link> instead.</li>
            </ul>
          </Panel>

          <Panel boxed className="p-4">
            <p className="head text-[15px] text-optic">For exit velo and bat speed</p>
            <ul className="mt-2 space-y-1.5 text-[14px] text-chalk-2">
              <li>Film in the Camera app&apos;s Slo-mo mode, then tap Upload a video here (Record with camera can&apos;t shoot slo-mo).</li>
              <li>Phone on a stand or fence, not in your hand.</li>
              <li>Side view, 10 to 15 feet from the plate, chest high, tipped slightly down.</li>
              <li>Get the pitch coming in and 4 to 6 feet in front of the plate in the shot.</li>
              <li>Daylight or bright lights. Dim light blurs the ball.</li>
            </ul>
            <Link href="/guide#speed" className="mt-2 inline-block text-[14px] text-optic">Full filming guide</Link>
          </Panel>
          </div>
        </>
      )}

      <div className={stage === "processing" ? "" : "hidden"}>
        <div className="stage relative overflow-hidden rounded-2xl">
          <canvas ref={canvasRef} className={`relative max-h-[52dvh] w-full object-contain ${reader === "file" ? "" : "hidden"}`} role="img" aria-label="Your video, frame by frame, while it's analyzed" />
          <video ref={videoRef} className={`relative max-h-[52dvh] w-full object-contain ${reader === "file" ? "hidden" : ""}`} muted playsInline aria-label="Your video, playing slowed down while it's analyzed" />
          {/* A scan line sweeping the clip while frames are tracked. */}
          <span className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden motion-reduce:hidden" aria-hidden="true">
            <span className="scan absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-optic/10 to-transparent" />
          </span>
          <span className="absolute left-3 top-3 flex items-center gap-2 rounded-md bg-night/75 px-2.5 py-1 text-[12px] font-bold text-chalk backdrop-blur-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-optic" aria-hidden="true" />
            Analyzing
          </span>
        </div>
        <div className="mt-5" role="status" aria-live="polite">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="label">Reading your video</p>
              <p className="mt-1 text-[15px] text-chalk">{progress.stage}</p>
            </div>
            <span className="jumbo text-[2.8rem] text-optic">
              {Math.round(progress.f * 100)}
              <span className="text-[1.2rem] text-chalk-3">%</span>
            </span>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-night-4" aria-hidden="true">
            <div className="h-full rounded-full bg-optic transition-[width] duration-200" style={{ width: `${Math.round(progress.f * 100)}%` }} />
          </div>
          <p className="mt-3 text-[13px] text-chalk-3">Goes frame by frame, so it takes longer than the clip does. Keep this screen open.</p>
        </div>
        <Button variant="ghost" className="mt-5" onClick={() => abortRef.current?.abort()}>Cancel</Button>
      </div>

      {stage === "done" && saved && (
        <div>
          {saved.swings.length > 0 ? (
            <>
              <p className="label flex items-center gap-2 text-optic">
                <span className="h-2 w-2 rounded-full bg-optic" aria-hidden="true" />
                Done
              </p>
              <h2 className="display t-m mt-1">
                {saved.swings.length} {saved.swings.length === 1 ? "swing" : "swings"} analyzed
              </h2>
              {note && <p className="mt-1 text-[13px] text-optic">{note}</p>}
              <p className="mt-1 text-[13px] text-chalk-3">
                Processed from video at {Math.round(saved.result.fps)} fps ({Math.round(saved.result.coverage * 100)}% of frames tracked)
                {saved.result.heardAudio ? ", contact from the video's sound" : ""}.{saved.result.truncated ? ` Only the first ${MAX_VIDEO_SECONDS} s were analyzed.` : ""}
              </p>
              <ol className="mt-5 space-y-3">
                {saved.swings.map((s) => (
                  <li key={s.id}>
                    <Link href={`/swings/${s.id}`} className="stage press flex items-center gap-4 overflow-hidden rounded-2xl py-3 pl-3 pr-4 hover:border-line-2">
                      <span className="h-24 w-[4.8rem] shrink-0">
                        <Strobe pose={s.pose} phases={s.analysis.phases} size={s.frameSize} hand={s.hand} handPath={s.analysis.handPath} className="h-full w-full" />
                      </span>
                      <span className="w-14 shrink-0">
                        <span className="jumbo block text-[2.6rem] text-chalk">{s.analysis.score.overall ?? "—"}</span>
                        <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.08em] text-chalk-3">Score</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <CueLine cue={s.analysis.cue} />
                        <SpeedLine m={s.analysis.metrics} />
                      </span>
                      <span className="text-chalk-3" aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <Panel variant="stage" className="relative overflow-hidden p-5">
              <span className="absolute inset-y-5 left-0 w-[3px] rounded-r bg-amber" aria-hidden="true" />
              <p className="label text-amber">No swing found</p>
              <h2 className="title mt-1.5">No swing found in that video</h2>
              <ul className="mt-2 space-y-1.5 text-[14px] text-chalk-2">
                <li>Make sure your whole body, including your shoes, stays in the picture.</li>
                <li>Practice swings at half speed don&apos;t count as swings.</li>
              </ul>
              {file && saved.result.slowMo === 1 && saved.result.fps < HIGH_SPEED_FPS && (
                <div className="mt-4">
                  <p className="text-[14px] text-chalk">Was it filmed in slow motion? The file doesn&apos;t say. Which slo-mo?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button variant="ghost" onClick={() => run(file, 4)}>120 fps</Button>
                    <Button variant="ghost" onClick={() => run(file, 8)}>240 fps</Button>
                  </div>
                </div>
              )}
            </Panel>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => setStage("choose")}>Record another</Button>
            <Link href="/swings" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-[15px] hover:bg-night-3">My Swings</Link>
          </div>
        </div>
      )}

      {stage === "error" && (
        <div role="alert" className="stage relative overflow-hidden rounded-2xl px-5 pb-6 pt-5">
          <span className="absolute inset-y-5 left-0 w-[3px] rounded-r bg-stitch" aria-hidden="true" />
          <p className="label text-stitch">Hold up</p>
          <h2 className="title mt-1.5">Couldn&apos;t analyze that video</h2>
          <p className="mt-2 max-w-prose text-[14px] leading-relaxed text-chalk-2">{error}</p>
          <Button className="mt-5" onClick={() => setStage("choose")}>Try another video</Button>
        </div>
      )}
    </div>
  );
}

export default function RecordPage() {
  return (
    <Suspense>
      <RecordInner />
    </Suspense>
  );
}
