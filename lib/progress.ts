"use client";

/**
 * Player progress, saved in the browser's LocalStorage.
 * Components read it with useProgress(); the functions below update it.
 */
import { useSyncExternalStore } from "react";
import { ACHIEVEMENTS } from "@/data/achievements";
import type { MissionId, Team } from "./types";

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

export const XP_PER_LEVEL = 100;
export const XP_PER_CORRECT = 20;
export const XP_COMPLETE_BONUS = 30;
export const XP_PERFECT_BONUS = 20;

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

export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const xpInLevel = (xp: number) => xp % XP_PER_LEVEL;
export const totalStars = (p: Progress) => Object.values(p.missions).reduce((n, m) => n + (m?.bestStars ?? 0), 0);

export function starsFor(correct: number, total: number) {
  const ratio = correct / total;
  if (ratio === 1) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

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
    const xpEarned = correct * XP_PER_CORRECT + XP_COMPLETE_BONUS + (perfect ? XP_PERFECT_BONUS : 0);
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

export function resetProgress() {
  save(() => DEFAULT);
}
