"use client";
// Hidden: the belt-phone test. Runs on a second phone worn snug on the hips while the hitter uses Gapper live on the
// first phone. Steps for the owner: docs/HIP-TURN-PROTOTYPE.md.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { findSwings, isBeltFile, type BeltFile, type BeltSwing, type MotionSample } from "@/lab/belt";
import { shareJson, stampName } from "@/lab/share";

const LAST_KEY = "gapper-belt-last";
const BUFFER_MS = 8000;

type Stage = "ready" | "asking" | "running" | "done";

type MotionPermission = { requestPermission?: () => Promise<"granted" | "denied"> };

export default function BeltTest() {
  const [stage, setStage] = useState<Stage>("ready");
  const [problem, setProblem] = useState<string | null>(null);
  const [swings, setSwings] = useState<BeltSwing[]>([]);
  const [hz, setHz] = useState(0);
  const [result, setResult] = useState<BeltFile | null>(null);
  const [saved, setSaved] = useState<BeltFile | null>(null);

  const buf = useRef<MotionSample[]>([]);
  const swingsRef = useRef<BeltSwing[]>([]);
  const started = useRef(0);
  const count = useRef(0);
  const lock = useRef<{ release: () => Promise<void> } | null>(null);

  // Read after mount (the page is prerendered without storage).
  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const f = JSON.parse(localStorage.getItem(LAST_KEY) ?? "null");
        if (isBeltFile(f)) setSaved(f);
      } catch {
        /* nothing saved */
      }
    });
  }, []);

  const onMotion = useCallback((e: DeviceMotionEvent) => {
    const r = e.rotationRate;
    const a = e.accelerationIncludingGravity;
    if (!r || !a || r.alpha === null || a.x === null) return;
    const t = typeof performance !== "undefined" && e.timeStamp > 0 ? performance.timeOrigin + e.timeStamp : Date.now();
    // rotationRate: alpha turns around the phone's z axis, beta around x, gamma around y.
    buf.current.push({ t, wx: r.beta ?? 0, wy: r.gamma ?? 0, wz: r.alpha ?? 0, ax: a.x ?? 0, ay: a.y ?? 0, az: a.z ?? 0 });
    count.current++;
    const cut = t - BUFFER_MS;
    let k = 0;
    while (k < buf.current.length && buf.current[k].t < cut) k++;
    if (k > 0) buf.current.splice(0, k);
  }, []);

  const keepAwake = useCallback(async () => {
    try {
      const wl = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock;
      if (wl) lock.current = await wl.request("screen");
    } catch {
      /* the screen may dim; the steps say to keep it on */
    }
  }, []);

  // While running: look for finished swings a few times a second, and show the motion rate.
  useEffect(() => {
    if (stage !== "running") return;
    let lastCount = count.current;
    let lastTick = Date.now();
    const scan = setInterval(() => {
      const last = swingsRef.current[swingsRef.current.length - 1];
      const found = findSwings(buf.current, last ? last.peakT : -Infinity);
      if (found.length) {
        swingsRef.current = [...swingsRef.current, ...found];
        setSwings(swingsRef.current);
      }
    }, 300);
    const rate = setInterval(() => {
      const now = Date.now();
      setHz(Math.round(((count.current - lastCount) * 1000) / (now - lastTick)));
      lastCount = count.current;
      lastTick = now;
    }, 1000);
    const noData = setTimeout(() => {
      if (count.current === 0) setProblem("This phone isn't sending motion data. Try Safari on iPhone or Chrome on Android, and allow Motion & Orientation.");
    }, 2500);
    const relock = () => {
      if (document.visibilityState === "visible") void keepAwake();
    };
    document.addEventListener("visibilitychange", relock);
    return () => {
      clearInterval(scan);
      clearInterval(rate);
      clearTimeout(noData);
      document.removeEventListener("visibilitychange", relock);
    };
  }, [stage, keepAwake]);

  useEffect(() => () => window.removeEventListener("devicemotion", onMotion), [onMotion]);

  async function start() {
    setProblem(null);
    setStage("asking");
    const DM = (typeof DeviceMotionEvent !== "undefined" ? DeviceMotionEvent : undefined) as (typeof DeviceMotionEvent & MotionPermission) | undefined;
    if (!DM) {
      setProblem("This browser has no motion sensor access. Use a phone.");
      setStage("ready");
      return;
    }
    if (DM.requestPermission) {
      try {
        const answer = await DM.requestPermission();
        if (answer !== "granted") {
          setProblem("Motion access was turned down. On iPhone: Settings › Safari › Motion & Orientation Access, then try again.");
          setStage("ready");
          return;
        }
      } catch {
        setProblem("Couldn't ask for motion access. Tap Start again.");
        setStage("ready");
        return;
      }
    }
    buf.current = [];
    swingsRef.current = [];
    count.current = 0;
    setSwings([]);
    setResult(null);
    started.current = Date.now();
    window.addEventListener("devicemotion", onMotion);
    await keepAwake();
    setStage("running");
  }

  async function stop() {
    window.removeEventListener("devicemotion", onMotion);
    // Catch a swing that ended in the last second.
    const last = swingsRef.current[swingsRef.current.length - 1];
    const tail = findSwings(buf.current, last ? last.peakT : -Infinity);
    const all = [...swingsRef.current, ...tail];
    const ended = Date.now();
    const file: BeltFile = {
      kind: "gapper-belt-test",
      version: 1,
      startedAt: started.current,
      endedAt: ended,
      sampleHz: Math.round((count.current * 1000) / Math.max(1, ended - started.current)),
      swings: all,
    };
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify(file));
    } catch {
      /* storage full: the file can still be shared */
    }
    setSaved(file);
    setResult(file);
    setSwings(all);
    setStage("done");
    await lock.current?.release().catch(() => {});
    lock.current = null;
  }

  const share = (file: BeltFile) => shareJson(file, stampName("gapper-belt", file.startedAt), "Gapper belt test");

  const lastSwing = swings[swings.length - 1];

  return (
    <div className="animate-rise mx-auto max-w-xl pb-12">
      <p className="btn-label text-[12px] text-amber">Lab test · not part of the app</p>
      <h1 className="display mt-2 text-[2.15rem] leading-[1.02]">Belt sensor test</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-chalk-2">
        This phone rides on your hips and measures how far they really turn. Your other phone films you in Gapper as normal.
        Then the <Link href="/lab/hips" className="text-optic underline">hip turn lab</Link> compares the two.
      </p>

      {stage !== "running" && stage !== "done" && (
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-chalk-2">
          <li>Wear this phone snug on your hips: a tight running belt, or tucked in your waistband at the small of your back. It must not flop around.</li>
          <li>Tap Start. On iPhone, tap Allow when it asks about motion.</li>
          <li>Keep this screen on. Don&apos;t lock the phone.</li>
          <li>On your other phone, start a live session in Gapper and take your swings.</li>
          <li>Come back here and tap Stop, then Share the file to the phone you filmed with.</li>
        </ol>
      )}

      {problem && <p className="mt-5 rounded-xl border border-stitch/50 bg-stitch-wash px-4 py-3 text-[15px] text-chalk">{problem}</p>}

      {stage !== "running" && stage !== "done" && (
        <Button size="lg" className="mt-6 w-full" onClick={start} disabled={stage === "asking"}>
          {stage === "asking" ? "Asking for motion access…" : "Start"}
        </Button>
      )}

      {stage === "running" && (
        <div className="stage mt-6 rounded-2xl px-5 py-6 text-center">
          <p className="btn-label text-[13px] text-chalk-2">Swings caught</p>
          <p className="display mt-1 text-[5rem] leading-none text-optic" aria-live="polite">{swings.length}</p>
          <p className="mt-3 text-[15px] text-chalk-2">
            {lastSwing ? `Last swing: hips turned ${lastSwing.total}°` : "Take a swing. Twist your hips hard to check it's working."}
          </p>
          <p className="mt-2 text-[13px] text-chalk-3">Motion readings: {hz} a second</p>
          <Button variant="ghost" size="lg" className="mt-6 w-full" onClick={stop}>
            Stop
          </Button>
        </div>
      )}

      {stage === "done" && result && (
        <div className="stage mt-6 rounded-2xl px-5 py-6">
          <p className="title text-chalk">{result.swings.length} {result.swings.length === 1 ? "swing" : "swings"} recorded</p>
          <p className="mt-1 text-[14px] text-chalk-2">Send this file to the phone you filmed with (AirDrop works), then open the hip turn lab there.</p>
          <Button size="lg" className="mt-5 w-full" onClick={() => share(result)}>
            Share the file
          </Button>
          <Button variant="ghost" className="mt-3 w-full" onClick={() => setStage("ready")}>
            Record another set
          </Button>
        </div>
      )}

      {stage === "ready" && saved && (
        <p className="mt-6 text-[14px] text-chalk-2">
          Last recording: {saved.swings.length} {saved.swings.length === 1 ? "swing" : "swings"}.{" "}
          <button type="button" className="text-optic underline" onClick={() => share(saved)}>
            Share it again
          </button>
        </p>
      )}
    </div>
  );
}
