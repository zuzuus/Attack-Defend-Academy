"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Home, LogIn, Trophy, UserRound } from "lucide-react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { XP_PER_LEVEL, levelOf, totalStars, useProgress, xpInLevel } from "@/lib/progress";
import { useAuthUser } from "@/lib/supabase/useAuthUser";
import { syncAccountProgress } from "@/lib/syncAccount";
import CityBackground from "./CityBackground";
import PixelSprite from "./PixelSprite";

/** Small square HUD button (home, back, help…) */
export const HUD_BUTTON =
  "panel-navy flex items-center gap-2 px-3 py-2 font-display text-base font-bold hover:bg-navy-light";

function PlayerProfile() {
  const p = useProgress();
  const xp = xpInLevel(p.xp);
  return (
    <div className="panel-navy flex items-center gap-3 px-3 py-2">
      <div className="rounded-md border-[3px] border-[#1d1b44] bg-pixel-blue p-1">
        <PixelSprite name="student" scale={2} label="Player avatar" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-bold">{p.name}</span>
          <span className="rounded bg-rose px-1.5 font-display text-sm font-bold text-ink">Lv {levelOf(p.xp)}</span>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="font-display text-sm font-bold text-sun">XP</span>
          <div
            className="relative h-3.5 w-24 overflow-hidden rounded-sm border-2 border-[#1d1b44] bg-[#1d1b44] sm:w-36"
            role="progressbar"
            aria-label="Experience"
            aria-valuenow={xp}
            aria-valuemax={XP_PER_LEVEL}
          >
            <div className="h-full bg-sun transition-[width] duration-500" style={{ width: `${xp}%` }} />
            <div className="absolute inset-x-0 top-0 h-1 bg-white/30" />
          </div>
          <span className="hidden font-display text-sm sm:inline">
            {xp}/{XP_PER_LEVEL}
          </span>
        </div>
      </div>
    </div>
  );
}

function Counters() {
  const p = useProgress();
  return (
    <>
      <div className="panel-navy flex items-center gap-2 px-3 py-2" title="Stars earned">
        <PixelSprite name="star" scale={2.5} label="Stars" />
        <span className="font-display text-lg font-bold">{totalStars(p)}</span>
      </div>
      <div className="panel-navy flex items-center gap-2 px-3 py-2" title="Badges unlocked">
        <Trophy className="size-5 text-sun" strokeWidth={2.5} aria-label="Badges" />
        <span className="font-display text-lg font-bold">
          {p.badges.length}/{ACHIEVEMENTS.length}
        </span>
      </div>
    </>
  );
}

/** Log in link for guests, profile link once signed in. */
function AccountButton() {
  const { user, loading } = useAuthUser();

  // Bring account progress into the game once per visit.
  useEffect(() => {
    if (user) syncAccountProgress(user.id);
  }, [user]);

  if (loading) return null;
  return user ? (
    <Link href="/profile" aria-label="My profile" className={HUD_BUTTON}>
      <UserRound className="size-5" strokeWidth={2.5} aria-hidden />
    </Link>
  ) : (
    <Link href="/login" className={HUD_BUTTON}>
      <LogIn className="size-4" strokeWidth={3} aria-hidden />
      Log in
    </Link>
  );
}

/** Pink ribbon banner used for screen titles. */
export function Ribbon({ children }: { children: React.ReactNode }) {
  const tail = "absolute top-3 h-full w-10 border-[3px] border-[#1d1b44] bg-rose-dark";
  return (
    <div className="relative mx-auto w-fit px-8">
      <span className={`${tail} left-0`} style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 35% 50%)" }} />
      <span className={`${tail} right-0`} style={{ clipPath: "polygon(0 0, 100% 0, 65% 50%, 100% 100%, 0 100%)" }} />
      <h1 className="relative rounded-md border-[3px] border-[#1d1b44] bg-rose px-6 py-2 font-display text-2xl font-bold text-ink shadow-[inset_0_3px_0_rgb(255_255_255/0.4),0_4px_0_#1d1b44] sm:px-10 sm:text-4xl">
        {children}
      </h1>
    </div>
  );
}

interface Props {
  children: React.ReactNode;
  back?: { href: string; label: string };
  /** Show the player profile HUD (hidden in gameplay, which has its own HUD) */
  hud?: boolean;
}

/** Shared frame for every screen: city background, player HUD and page transition. */
export default function GameScreen({ children, back, hud = true }: Props) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <CityBackground />

      {hud && (
        <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 pt-5 sm:px-6">
          <PlayerProfile />
          <Counters />
          <div className="ml-auto flex items-center gap-3">
            {back && (
              <Link href={back.href} className={HUD_BUTTON}>
                <ArrowLeft className="size-4" strokeWidth={3} aria-hidden />
                {back.label}
              </Link>
            )}
            <AccountButton />
            <Link href="/" aria-label="Home" className={HUD_BUTTON}>
              <Home className="size-5" strokeWidth={2.5} aria-hidden />
            </Link>
          </div>
        </header>
      )}

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 animate-screen-in px-4 pb-28 pt-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
