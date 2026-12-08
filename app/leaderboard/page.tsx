"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Play, RotateCcw } from "lucide-react";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import PixelSprite from "@/components/PixelSprite";
import { MISSIONS } from "@/data/missions";

interface Player {
  rank: number;
  displayName: string;
  totalXp: number;
  level: number;
  missionsCompleted: number;
  isMe: boolean;
}

const MEDAL = ["bg-sun", "bg-lavender-light", "bg-rose"];

export default function LeaderboardPage() {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/leaderboard?limit=10", { cache: "no-store" })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (cancelled) return;
        if (res.status === 401) return router.replace("/login?next=/leaderboard");
        if (!res.ok || !body?.success) throw new Error(body?.error ?? `HTTP ${res.status}`);
        setError("");
        setPlayers(body.data.players);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Leaderboard API error:", err);
        setError("Unable to load the leaderboard. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [retry, router]);

  const me = players?.find((p) => p.isMe);

  return (
    <GameScreen back={{ href: "/missions", label: "Missions" }}>
      <Ribbon>Leaderboard</Ribbon>

      {error ? (
        <>
          <DialogueBox className="mx-auto mt-8 max-w-3xl">
            <p role="alert">{error}</p>
          </DialogueBox>
          <div className="mt-6 flex justify-center">
            <GameButton icon={RotateCcw} onClick={() => setRetry((n) => n + 1)}>
              Try Again
            </GameButton>
          </div>
        </>
      ) : !players ? (
        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p role="status">Loading the top cadets...</p>
        </DialogueBox>
      ) : players.length === 0 ? (
        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p>No scores yet. Finish a mission while logged in to claim the top spot!</p>
        </DialogueBox>
      ) : (
        <section className="panel-navy mx-auto mt-8 max-w-3xl p-5">
          <ol className="space-y-2.5">
            {players.map((p) => (
              <li
                key={`${p.rank}-${p.displayName}`}
                className={`flex items-center gap-3 rounded-md border-[3px] border-[#1d1b44] px-3 py-2 ${
                  p.isMe ? "bg-pixel-blue" : "bg-navy-light"
                }`}
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-md border-[3px] border-[#1d1b44] font-display text-lg font-bold text-ink ${
                    MEDAL[p.rank - 1] ?? "bg-cream"
                  }`}
                  aria-label={`Rank ${p.rank}`}
                >
                  {p.rank}
                </span>
                <PixelSprite name="student" scale={2} />
                <span className="min-w-0 flex-1 truncate font-display text-lg font-bold">
                  {p.displayName}
                  {p.isMe && <span className="ml-2 text-sm text-sun">(you)</span>}
                </span>
                <span className="hidden font-display text-sm text-white/75 sm:inline">
                  {p.missionsCompleted}/{MISSIONS.length} missions
                </span>
                <span className="rounded bg-rose px-1.5 font-display text-sm font-bold text-ink">Lv {p.level}</span>
                <span className="w-20 text-right font-display text-lg font-bold text-sun">{p.totalXp} XP</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {players && (
        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          {me ? (
            <p>You&apos;re number {me.rank}! Replay missions with a perfect score to climb higher.</p>
          ) : (
            <p>You&apos;re not on the board yet. Every finished mission earns XP. Let&apos;s go!</p>
          )}
        </DialogueBox>
      )}

      <div className="mt-6 flex justify-center">
        <GameButton href="/missions" icon={Play}>
          Play a Mission
        </GameButton>
      </div>
    </GameScreen>
  );
}
