"use client";

import { mergeAccountProgress, setPlayerName, type AccountMission } from "@/lib/progress";

let syncedFor: string | null = null;

/**
 * Once per page load per account: pull the player's name and saved progress
 * from the API into the game's local progress, so the HUD, stars, badges and
 * mission unlocks match the account on any device.
 */
export async function syncAccountProgress(userId: string) {
  if (syncedFor === userId) return;
  syncedFor = userId;

  try {
    const [profileRes, progressRes] = await Promise.all([
      fetch("/api/profile", { cache: "no-store" }),
      fetch("/api/progress", { cache: "no-store" }),
    ]);
    const profile = await profileRes.json().catch(() => null);
    const progress = await progressRes.json().catch(() => null);

    if (profile?.success) setPlayerName(profile.data.displayName);
    if (progress?.success) {
      const { summary, missions } = progress.data as {
        summary: { totalXp: number; perfectRuns: number };
        missions: AccountMission[];
      };
      mergeAccountProgress(summary.totalXp, summary.perfectRuns, missions);
    }
  } catch (err) {
    syncedFor = null; // try again on the next screen
    console.error("Account sync failed:", err);
  }
}

/** Call after logging out so the next account syncs fresh. */
export function resetAccountSync() {
  syncedFor = null;
}
