"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, LogOut, Pencil, Play, RotateCcw, Save, Trophy } from "lucide-react";
import { FormMessage } from "@/components/AuthForm";
import ClassPanel from "@/components/ClassPanel";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import { StarRow } from "@/components/MissionCard";
import PixelSprite from "@/components/PixelSprite";
import { getMission } from "@/data/missions";
import { setPlayerName } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";
import { resetAccountSync } from "@/lib/syncAccount";
import type { MissionId, Team } from "@/lib/types";

interface Profile {
  email: string | null;
  displayName: string;
  role: "student" | "teacher";
  createdAt: string;
}

interface ProgressData {
  summary: { totalXp: number; level: number; attempts: number; missionsCompleted: number; totalStars: number };
  missions: { missionId: MissionId; name: string; attempts: number; bestStars: number; bestScore: number | null; teams: Team[] }[];
  attempts: { id: string; missionId: MissionId; team: Team; correct: number; total: number; stars: number; xpEarned: number; createdAt: string }[];
}

async function getJson<T>(url: string): Promise<{ status: number; data?: T; error?: string }> {
  const res = await fetch(url, { cache: "no-store" });
  const body = await res.json().catch(() => null);
  return res.ok && body?.success ? { status: res.status, data: body.data } : { status: res.status, error: body?.error ?? "Request failed" };
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [nameError, setNameError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getJson<Profile>("/api/profile"), getJson<ProgressData>("/api/progress")]).then(([p, g]) => {
      if (cancelled) return;
      if (p.status === 401 || g.status === 401) {
        router.replace("/login?next=/profile");
        return;
      }
      if (!p.data || !g.data) {
        setError(p.error ?? g.error ?? "Unable to load your profile.");
        return;
      }
      setError("");
      setProfile(p.data);
      setProgress(g.data);
      setPlayerName(p.data.displayName);
    });
    return () => {
      cancelled = true;
    };
  }, [retry, router]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNameError("");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: nameDraft }),
    });
    const body = await res.json().catch(() => null);
    setSaving(false);
    if (!res.ok || !body?.success) {
      setNameError(body?.error ?? "Could not save your name.");
      return;
    }
    setProfile((p) => (p ? { ...p, displayName: body.data.displayName } : p));
    setPlayerName(body.data.displayName);
    setEditing(false);
  }

  async function logOut() {
    await createClient().auth.signOut();
    resetAccountSync();
    router.push("/");
    router.refresh();
  }

  if (error) {
    return (
      <GameScreen back={{ href: "/missions", label: "Missions" }}>
        <Ribbon>My Profile</Ribbon>
        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p role="alert">{error}</p>
        </DialogueBox>
        <div className="mt-6 flex justify-center">
          <GameButton icon={RotateCcw} onClick={() => setRetry((n) => n + 1)}>
            Try Again
          </GameButton>
        </div>
      </GameScreen>
    );
  }

  if (!profile || !progress) {
    return (
      <GameScreen back={{ href: "/missions", label: "Missions" }}>
        <Ribbon>My Profile</Ribbon>
        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p role="status">Loading your profile...</p>
        </DialogueBox>
      </GameScreen>
    );
  }

  const { summary } = progress;
  const stats = [
    { label: "Level", value: summary.level },
    { label: "Total XP", value: summary.totalXp },
    { label: "Stars", value: summary.totalStars },
    { label: "Missions", value: `${summary.missionsCompleted}/${progress.missions.length}` },
    { label: "Runs played", value: summary.attempts },
  ];

  return (
    <GameScreen back={{ href: "/missions", label: "Missions" }}>
      <Ribbon>My Profile</Ribbon>

      {/* Account card */}
      <section className="panel-navy mt-8 flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
        <div className="mx-auto flex size-24 shrink-0 items-center justify-center rounded-lg border-[3px] border-[#1d1b44] bg-pixel-blue sm:mx-0">
          <PixelSprite name="student" scale={4} label="Player avatar" />
        </div>

        <div className="min-w-0 flex-1">
          {editing ? (
            <form onSubmit={saveName} className="flex flex-wrap items-center gap-3">
              <label className="sr-only" htmlFor="displayName">
                Display name
              </label>
              <input
                id="displayName"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                minLength={2}
                maxLength={24}
                required
                className="rounded-md border-[3px] border-[#1d1b44] bg-white px-3 py-1.5 font-display text-xl font-bold text-ink outline-none focus:border-sun"
              />
              <GameButton type="submit" icon={Save} variant="mint" disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </GameButton>
              <GameButton variant="lavender" onClick={() => setEditing(false)}>
                Cancel
              </GameButton>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-3xl font-bold">{profile.displayName}</h2>
              <span className="rounded bg-rose px-2 font-display text-sm font-bold capitalize text-ink">{profile.role}</span>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(profile.displayName);
                  setEditing(true);
                }}
                className="flex items-center gap-1 font-display text-sm font-bold text-lavender hover:text-white"
              >
                <Pencil className="size-4" aria-hidden /> Edit name
              </button>
            </div>
          )}
          {nameError && (
            <div className="mt-2 max-w-md">
              <FormMessage kind="error">{nameError}</FormMessage>
            </div>
          )}
          <p className="mt-1 text-sm text-white/75">
            {profile.email} · Joined {formatDate(profile.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {profile.role === "teacher" && (
            <GameButton href="/teacher" icon={GraduationCap} variant="blue">
              Teacher
            </GameButton>
          )}
          <GameButton href="/leaderboard" icon={Trophy}>
            Leaderboard
          </GameButton>
          <GameButton onClick={logOut} icon={LogOut} variant="pink">
            Log Out
          </GameButton>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Account stats" className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="panel-cream px-4 py-3 text-center">
            <p className="font-display text-3xl font-bold text-ink">{s.value}</p>
            <p className="font-display text-sm font-bold text-ink/70">{s.label}</p>
          </div>
        ))}
      </section>

      {profile.role === "student" && <ClassPanel />}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Per mission */}
        <section className="panel-navy p-5">
          <h2 className="font-display text-xl font-bold">Missions</h2>
          <ul className="mt-3 divide-y-2 divide-white/10">
            {progress.missions.map((m) => (
              <li key={m.missionId} className="flex flex-wrap items-center gap-3 py-2.5">
                <span className="flex-1 font-display font-bold">{m.name}</span>
                <StarRow stars={m.bestStars} />
                <span className="w-28 text-right text-sm text-white/75">
                  {m.bestScore === null ? "Not played" : `Best ${m.bestScore}%`}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Recent runs */}
        <section className="panel-navy p-5">
          <h2 className="font-display text-xl font-bold">Recent runs</h2>
          {progress.attempts.length === 0 ? (
            <div className="mt-3 space-y-4">
              <p className="text-white/80">No runs saved yet. Finish a mission while logged in and it appears here.</p>
              <GameButton href="/missions" icon={Play}>
                Play a Mission
              </GameButton>
            </div>
          ) : (
            <ul className="mt-3 divide-y-2 divide-white/10">
              {progress.attempts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                  <span
                    className={`rounded px-1.5 font-display font-bold text-white ${a.team === "red" ? "bg-red-team" : "bg-blue-team"}`}
                  >
                    {a.team === "red" ? "Red" : "Blue"}
                  </span>
                  <span className="flex-1 font-display text-base font-bold">{getMission(a.missionId)?.name ?? a.missionId}</span>
                  <span>
                    {a.correct}/{a.total}
                  </span>
                  <span className="text-sun">+{a.xpEarned} XP</span>
                  <span className="w-24 text-right text-white/60">{formatDate(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        <p>Every mission you finish while logged in is saved to your account. Keep going, {profile.displayName}!</p>
      </DialogueBox>
    </GameScreen>
  );
}
