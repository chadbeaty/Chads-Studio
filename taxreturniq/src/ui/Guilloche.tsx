/** The fine wavy lines printed on checks so they're hard to copy. Drawn from waves, never from a real check. */
const wave = (y: number, n: number, w: number, amp: number, turns: number) => {
  let d = "";
  for (let i = 0; i <= 60; i++) { const t = i / 60, a = Math.sin(t * Math.PI * 2 * turns + n * 0.32) * amp + Math.sin(t * Math.PI * 2 * (turns + 2) - n * 0.21) * amp * 0.45; d += `${i ? "L" : "M"}${(t * w).toFixed(1)} ${(y + a).toFixed(1)}`; }
  return d;
};
export const WAVES = Array.from({ length: 22 }, (_, n) => wave(12 + n * 11, n, 640, 15, 3)).join("");
export function Guilloche({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 640 260" preserveAspectRatio="none" aria-hidden="true"><path d={WAVES} fill="none" stroke="currentColor" strokeWidth=".7" vectorEffect="non-scaling-stroke" /></svg>;
}
const petals = Array.from({ length: 24 }, (_, i) => i * 7.5);
/** An engraved rosette, like the ones in the corners of old certificates. */
export function Rosette({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="-50 -50 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth=".55">{petals.map((a) => <ellipse key={a} rx="46" ry="17" transform={`rotate(${a})`} />)}</g></svg>;
}
