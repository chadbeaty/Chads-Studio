"use client";
import { useState } from "react";
import { activeChildren, useStore } from "@/lib/store";

/** The children list plus a remembered selection for Roadmap/Progress. */
export function useChildChoice() {
  const kids = useStore(activeChildren);
  const [chosen, setChosen] = useState<string | null>(null);
  const child = kids?.find((k) => k.id === chosen) ?? kids?.[0];
  return { kids: kids ?? [], child, setChosen, loading: kids === undefined };
}
