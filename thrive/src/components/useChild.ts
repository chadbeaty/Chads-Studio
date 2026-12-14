"use client";
import { useState } from "react";
import { activeChildren, useStore } from "@/lib/store";

// The child you last picked, remembered while the app is open, so Today, Explore and My Child agree.
let remembered: string | null = null;

/** The children list plus the chosen child (the first one until a parent picks another). */
export function useChildChoice() {
  const kids = useStore(activeChildren);
  const [chosen, setChosenState] = useState<string | null>(remembered);
  const setChosen = (id: string) => {
    remembered = id;
    setChosenState(id);
  };
  const child = kids?.find((k) => k.id === chosen) ?? kids?.[0];
  return { kids: kids ?? [], child, setChosen, loading: kids === undefined };
}
