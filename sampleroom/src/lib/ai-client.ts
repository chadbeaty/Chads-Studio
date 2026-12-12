"use client";

import type { AiRequest } from "./ai-schema";

const PASS_KEY = "sampleroom.aiPasscode";

export const getPasscode = () => (typeof window === "undefined" ? "" : localStorage.getItem(PASS_KEY) ?? "");
export const setPasscode = (v: string) => localStorage.setItem(PASS_KEY, v);

export async function aiStatus(): Promise<{ enabled: boolean; model: string | null }> {
  try {
    const r = await fetch("/api/ai", { cache: "no-store" });
    return r.ok ? r.json() : { enabled: false, model: null };
  } catch {
    return { enabled: false, model: null };
  }
}

export async function askAi<T>(req: AiRequest): Promise<T> {
  const r = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json", "x-passcode": getPasscode() }, body: JSON.stringify(req) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error ?? "AI request failed.");
  return data.result as T;
}
