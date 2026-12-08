"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, CloudCheck, CloudOff, Map, RotateCcw, Shield, Swords, Zap } from "lucide-react";
import AchievementBadge from "@/components/AchievementBadge";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import PixelSprite from "@/components/PixelSprite";
import { ACHIEVEMENTS } from "@/data/achievements";
import { getMission } from "@/data/missions";
import { QUESTIONS } from "@/data/questions";
import { levelOf, retryMission, useHydrated, useProgress } from "@/lib/progress";
import { useSaveStatus } from "@/lib/saveAttempt";

const GUIDE_LINES = [
  "",
  "Mission complete! Every expert started somewhere — replay it to earn more stars.",
  "Great job! You spotted most of the tricks. One more go for a perfect score?",
  "PERFECT! You're a true cyber defender. The whole Academy is safer thanks to you!",
];

/** Shows whether this run reached the player's account. */
function SaveNotice() {
  const status = useSaveStatus();
  if (status === "idle") return null;

  const base = "mt-4 flex items-center gap-2 rounded-md border-2 px-3 py-1 text-sm font-bold";
  if (status === "saving") return <p className={`${base} border-lavender/40 text-lavender`} role="status">Saving to your account...</p>;
  if (status === "saved")
    return (
      <p className={`${base} border-mint bg-mint/20 text-white`} role="status">
        <CloudCheck className="size-4 text-mint" aria-hidden /> Saved to your account ·{" "}
        <Link href="/leaderboard" className="underline">
          Leaderboard
        </Link>
      </p>
    );
  if (status === "failed")
    return (
      <p className={`${base} border-wrong bg-wrong/20 text-white`} role="alert">
        <CloudOff className="size-4" aria-hidden /> Couldn&apos;t save online. It&apos;s still saved on this device.
      </p>
    );
  return (
    <p className={`${base} border-lavender/40 text-white/85`}>
      <CloudOff className="size-4" aria-hidden /> Saved on this device only ·{" "}
      <Link href="/login?next=/missions" className="text-sun underline">
        Log in to keep it
      </Link>
    </p>
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const progress = useProgress();
  const hydrated = useHydrated();
  const result = progress.lastResult;
  const mission = getMission(result?.missionId);

  if (!hydrated || !result || !mission) {
    return (
      <GameScreen back={{ href: "/missions", label: "Missions" }}>
        <div className="panel-navy mx-auto mt-10 max-w-md p-6 text-center">
          <p className="font-display text-2xl font-bold">{hydrated ? "No mission results yet" : "Loading…"}</p>
          {hydrated && (
            <GameButton href="/missions" icon={Map} className="mt-4">
              Go to Missions
            </GameButton>
          )}
        </div>
      </GameScreen>
    );
  }

  const isRed = result.team === "red";
  const lessons = QUESTIONS[result.missionId][result.team].map((q) => q.lesson);
  const newBadges = ACHIEVEMENTS.filter((a) => result.newBadges.includes(a.id));

  const retry = () => {
    retryMission(result.missionId, result.team);
    router.push("/gameplay");
  };

  return (
    <GameScreen>
      <Ribbon>Mission Complete!</Ribbon>

      <div className="mx-auto mt-8 grid max-w-5xl gap-6 lg:grid-cols-[1fr_1.1fr]">
        {/* Score card */}
        <section className="panel-navy flex flex-col items-center p-6 text-center">
          <div
            className="flex size-24 items-center justify-center rounded-lg border-[3px] border-[#1d1b44]"
            style={{ backgroundColor: mission.tint }}
          >
            <PixelSprite name={mission.sprite} scale={4} />
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold">
            Mission {mission.number}: {mission.name}
          </h2>
          <span
            className={`mt-2 flex items-center gap-1.5 rounded-md border-[3px] border-[#1d1b44] px-2.5 py-0.5 font-display text-base font-bold ${
              isRed ? "bg-red-team" : "bg-blue-team"
            }`}
          >
            {isRed ? <Swords className="size-4" aria-hidden /> : <Shield className="size-4" aria-hidden />}
            {isRed ? "Red Team" : "Blue Team"}
          </span>

          {/* Stars */}
          <div className="mt-5 flex items-end gap-3" aria-label={`${result.stars} of 3 stars`}>
            {[0, 1, 2].map((i) => (
              <PixelSprite
                key={i}
                name="star"
                scale={i === 1 ? 9 : 7}
                palette={i < result.stars ? undefined : { y: "#6b6f9e" }}
                className={`animate-pop drop-shadow-[0_4px_0_rgb(0_0_0/0.3)] ${i === 1 ? "-translate-y-3" : ""}`}
              />
            ))}
          </div>

          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <div className="rounded-lg border-[3px] border-[#1d1b44] bg-navy-light p-3">
              <p className="font-display text-sm font-bold text-lavender">Score</p>
              <p className="font-display text-3xl font-bold">
                {result.correct}/{result.total}
              </p>
            </div>
            <div className="rounded-lg border-[3px] border-[#1d1b44] bg-navy-light p-3">
              <p className="font-display text-sm font-bold text-lavender">XP earned</p>
              <p className="font-display text-3xl font-bold text-sun">+{result.xpEarned}</p>
            </div>
          </div>

          <SaveNotice />

          {result.levelUp && (
            <p className="mt-4 flex animate-pop items-center gap-2 rounded-md border-[3px] border-[#1d1b44] bg-sun px-4 py-1.5 font-display text-xl font-bold text-ink">
              <Zap className="size-5" aria-hidden /> Level up! You reached Level {levelOf(progress.xp)}
            </p>
          )}

          <div className="mt-auto flex flex-wrap justify-center gap-3 pt-6">
            <GameButton variant="lavender" icon={RotateCcw} onClick={retry}>
              Retry Mission
            </GameButton>
            <GameButton href="/missions" icon={Map}>
              Mission Centre
            </GameButton>
          </div>
        </section>

        <div className="flex flex-col items-stretch gap-6 self-start">
          {/* New badges */}
          {newBadges.length > 0 && (
            <section className="panel-cream p-5">
              <h2 className="font-display text-xl font-bold">New badge{newBadges.length > 1 ? "s" : ""} unlocked!</h2>
              <ul className="mt-3 space-y-3">
                {newBadges.map((b) => (
                  <li key={b.id} className="flex animate-pop items-center gap-3">
                    <AchievementBadge badge={b} unlocked size="lg" />
                    <div>
                      <p className="font-display text-lg font-bold">{b.name}</p>
                      <p className="text-sm font-semibold text-ink/70">{b.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Lessons learned */}
          <section className="panel-cream p-5">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <BookOpen className="size-5 text-blue-team" aria-hidden /> Lessons learned
            </h2>
            <ul className="mt-3 space-y-2.5">
              {lessons.map((l) => (
                <li key={l} className="flex gap-2.5 font-semibold leading-snug">
                  <PixelSprite name="star" scale={2} className="mt-1 shrink-0" />
                  {l}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        <p>{GUIDE_LINES[result.stars]}</p>
      </DialogueBox>
    </GameScreen>
  );
}
