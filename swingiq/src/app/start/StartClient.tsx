"use client";
import { useEffect } from "react";
import { usePlayers } from "@/components/PlayerProvider";
import { Setup } from "@/components/Setup";
import { PageSkeleton } from "@/components/ui";
import { addBatHref, batFromSearch } from "@/lib/batlink";
import { setHitterCookie } from "@/lib/hitterCookie";
import type { Player } from "@/lib/store/types";

/** Home, or the add-a-bat form when they came from "Add" on the public bat pages. */
function next() {
  const bat = batFromSearch(window.location.search);
  return bat ? addBatHref(bat) : "/";
}

/** Where the scroll site's "Start swinging" lands. A hitter who already exists goes straight to the app. */
export function StartClient() {
  const { ready, player, storageOk, savePlayer } = usePlayers();

  useEffect(() => {
    if (!ready || !player) return;
    setHitterCookie(true);
    // A full navigation, so "/" is fetched again with the cookie and serves the app instead of the site.
    window.location.replace(next());
  }, [ready, player]);

  if (!ready || player) return <PageSkeleton />;

  const onSave = async (p: Player) => {
    await savePlayer(p);
    setHitterCookie(true);
    window.location.replace(next());
  };
  return <Setup onSave={onSave} storageOk={storageOk} />;
}
