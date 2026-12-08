"use client";

/**
 * Player progress, saved in the browser's LocalStorage.
 * Components read it with useProgress(); the functions below update it.
 */
import { useSyncExternalStore } from "react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { levelOf, starsFor, xpFor } from "./scoring";
import type { MissionId, Team } from "./types";

// Scoring rules live in ./scoring so the API can reuse them; re-exported for existing imports.
export { XP_PER_LEVEL, XP_PER_CORRECT, XP_COMPLETE_BONUS, XP_PERFECT_BONUS, levelOf, xpInLevel, starsFor } from "./scoring";

export interface MissionRecord {
  bestStars: number;
  bestCorrect: number;
  total: number;
  teams: Team[];
}

export interface MissionResult {
  missionId: MissionId;
  team: Team;
  correct: number;
  total: number;
  xpEarned: number;
  stars: number;
  newBadges: string[];
  levelUp: boolean;
}

export interface Progress {
  name: string;
  xp: number;
  missionId: MissionId;
  team: Team;
  /** Changes every time a mission (re)starts, so the gameplay screen resets */
  runId: number;
  missions: Partial<Record<MissionId, MissionRecord>>;
  badges: string[];
  perfectRuns: number;
  lastResult: MissionResult | null;
}


const KEY = "ada:progress:v1";
const EVENT = "ada-progress-change";

const DEFAULT: Progress = {
  name: "Student01",
  xp: 0,
  missionId: "phishing",
  team: "blue",
  runId: 0,
  missions: {},
  badges: [],
  perfectRuns: 0,
  lastResult: null,
};

/* ───────── Reading & writing ───────── */

let cachedRaw: string | null | undefined;
let cached: Progress = DEFAULT;
let memoryRaw: string | null = null; // fallback if LocalStorage is blocked

function readRaw() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return memoryRaw;
  }
}

function read(): Progress {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
    } catch {
      cached = DEFAULT;
    }
  }
  return cached;
}

function save(update: (p: Progress) => Progress) {
  const raw = JSON.stringify(update(read()));
  memoryRaw = raw;
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // LocalStorage unavailable — progress lasts for this visit only.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useProgress() {
  return useSyncExternalStore(subscribe, read, () => DEFAULT);
}

const noop = () => () => {};
/** False during the server render, true in the browser. */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/* ───────── Game rules ───────── */

export const totalStars = (p: Progress) => Object.values(p.missions).reduce((n, m) => n + (m?.bestStars ?? 0), 0);

/** A mission is playable once the one before it has been completed. */
export function isUnlocked(p: Progress, order: MissionId[], id: MissionId) {
  const i = order.indexOf(id);
  return i <= 0 || !!p.missions[order[i - 1]];
}

/* ───────── Actions ───────── */

export function selectMission(missionId: MissionId) {
  save((p) => ({ ...p, missionId }));
}

/** Choose a team and start a fresh run of the selected mission. */
export function startMission(team: Team) {
  save((p) => ({ ...p, team, runId: p.runId + 1 }));
}

export function retryMission(missionId: MissionId, team: Team) {
  save((p) => ({ ...p, missionId, team, runId: p.runId + 1 }));
}

export function completeMission(missionId: MissionId, team: Team, correct: number, total: number) {
  save((p) => {
    const perfect = correct === total;
    const stars = starsFor(correct, total);
    const xpEarned = xpFor(correct, total);
    const prev = p.missions[missionId];

    const next: Progress = {
      ...p,
      xp: p.xp + xpEarned,
      perfectRuns: p.perfectRuns + (perfect ? 1 : 0),
      missions: {
        ...p.missions,
        [missionId]: {
          bestStars: Math.max(prev?.bestStars ?? 0, stars),
          bestCorrect: Math.max(prev?.bestCorrect ?? 0, correct),
          total,
          teams: Array.from(new Set([...(prev?.teams ?? []), team])),
        },
      },
    };

    const newBadges = ACHIEVEMENTS.filter((a) => !p.badges.includes(a.id) && a.check(next)).map((a) => a.id);
    return {
      ...next,
      badges: [...p.badges, ...newBadges],
      lastResult: {
        missionId,
        team,
        correct,
        total,
        xpEarned,
        stars,
        newBadges,
        levelUp: levelOf(next.xp) > levelOf(p.xp),
      },
    };
  });
}

/** Per-mission summary returned by GET /api/progress. */
export interface AccountMission {
  missionId: MissionId;
  attempts: number;
  bestStars: number;
  bestCorrect: number;
  total: number;
  teams: Team[];
}

/**
 * Merge progress saved to the player's account into local progress.
 * Keeps the best of both, so nothing earned on this device is lost.
 */
export function mergeAccountProgress(accountXp: number, accountPerfectRuns: number, missions: AccountMission[]) {
  save((p) => {
    const merged = { ...p.missions };
    for (const m of missions) {
      if (!m.attempts) continue;
      const local = merged[m.missionId];
      merged[m.missionId] = {
        bestStars: Math.max(local?.bestStars ?? 0, m.bestStars),
        bestCorrect: Math.max(local?.bestCorrect ?? 0, m.bestCorrect),
        total: m.total,
        teams: Array.from(new Set([...(local?.teams ?? []), ...m.teams])),
      };
    }

    const next: Progress = {
      ...p,
      xp: Math.max(p.xp, accountXp),
      perfectRuns: Math.max(p.perfectRuns, accountPerfectRuns),
      missions: merged,
    };
    const earned = ACHIEVEMENTS.filter((a) => !p.badges.includes(a.id) && a.check(next)).map((a) => a.id);
    return { ...next, badges: [...p.badges, ...earned] };
  });
}

/** Show the signed-in player's display name in the HUD. */
export function setPlayerName(name: string) {
  const clean = name.trim().slice(0, 24);
  if (clean && read().name !== clean) save((p) => ({ ...p, name: clean }));
}

export function resetProgress() {
  save(() => DEFAULT);
}
