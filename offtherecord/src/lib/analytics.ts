"use client";
// Player-journey analytics: did people start, finish, replay, share and come back? Events go to /api/events,
// which stores them only when the database is connected. No personal data: an anonymous device id, the event
// name and a few properties.
import { getSave } from "./store";

import type { EventName } from "./events";
export { EVENTS, type EventName } from "./events";

export function track(name: EventName, props: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  const anon = getSave().anonId;
  const body = JSON.stringify({ name, props, anon });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
    else void fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
  } catch {
    /* analytics must never break the game */
  }
}
