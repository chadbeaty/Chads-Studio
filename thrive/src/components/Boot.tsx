"use client";
import { useEffect } from "react";
import { markOpened } from "@/lib/store";
import { startSync } from "@/lib/sync";

/** Runs once per app load: records the open (beta metric, on device) and starts cloud sync if it's set up. */
export function Boot() {
  useEffect(() => {
    markOpened();
    void startSync();
  }, []);
  return null;
}
