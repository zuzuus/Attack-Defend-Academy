"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import type { MissionId, Team } from "@/lib/types";

/** Where the latest finished mission stands with the account. */
export type SaveStatus = "idle" | "saving" | "saved" | "guest" | "failed";

let status: SaveStatus = "idle";
const listeners = new Set<() => void>();

function setStatus(next: SaveStatus) {
  status = next;
  listeners.forEach((l) => l());
}

/** Results screen reads this to show "Saved to your account" or a log-in prompt. */
export function useSaveStatus() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => status,
    () => "idle" as SaveStatus,
  );
}

/**
 * Send a finished mission to POST /api/progress when the player is logged in.
 * Guests skip it; LocalStorage still keeps their progress either way.
 */
export async function saveAttemptOnline(missionId: MissionId, team: Team, correct: number, total: number) {
  setStatus("saving");
  try {
    const { data } = await createClient().auth.getSession();
    if (!data.session) return setStatus("guest");

    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ missionId, team, correct, total }),
      keepalive: true, // finish even though the game moves on to /results
    });
    if (!res.ok) {
      console.error("Could not save mission online:", res.status);
      return setStatus("failed");
    }
    setStatus("saved");
  } catch (err) {
    console.error("Could not save mission online:", err);
    setStatus("failed");
  }
}
