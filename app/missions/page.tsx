"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, MapPin, Play, RotateCcw } from "lucide-react";
import AchievementBadge from "@/components/AchievementBadge";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import MissionCard, { StarRow } from "@/components/MissionCard";
import PixelSprite from "@/components/PixelSprite";
import { ACHIEVEMENTS } from "@/data/achievements";
import { DIFFICULTY_STYLE, MISSIONS } from "@/data/missions";
import { isUnlocked, selectMission, useProgress } from "@/lib/progress";

const ORDER = MISSIONS.map((m) => m.id);

export default function MissionsPage() {
  const router = useRouter();
  const progress = useProgress();
  const [selectedId, setSelectedId] = useState(MISSIONS[0].id);
  const selected = MISSIONS.find((m) => m.id === selectedId) ?? MISSIONS[0];
  const record = progress.missions[selected.id];
  const locked = !isUnlocked(progress, ORDER, selected.id);
  const previous = MISSIONS[selected.number - 2];

  const play = () => {
    selectMission(selected.id);
    router.push("/team-selection");
  };

  return (
    <GameScreen back={{ href: "/", label: "Menu" }}>
      <Ribbon>Select a Mission</Ribbon>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {MISSIONS.map((m) => (
          <MissionCard
            key={m.id}
            mission={m}
            stars={progress.missions[m.id]?.bestStars ?? 0}
            locked={!isUnlocked(progress, ORDER, m.id)}
            completed={!!progress.missions[m.id]}
            selected={m.id === selectedId}
            onSelect={() => setSelectedId(m.id)}
          />
        ))}
      </div>

      {/* Mission briefing */}
      <section key={selected.id} className="panel-navy mt-8 grid animate-pop gap-5 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <div
          className="mx-auto flex size-28 items-center justify-center rounded-lg border-[3px] border-[#1d1b44]"
          style={{ backgroundColor: selected.tint }}
        >
          <PixelSprite name={selected.sprite} scale={5} />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl font-bold">
              Mission {selected.number}: {selected.name}
            </h2>
            <span className={`rounded border-2 border-[#1d1b44] px-2 font-display text-sm font-bold ${DIFFICULTY_STYLE[selected.difficulty]}`}>
              {selected.difficulty}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-lavender">
            <MapPin className="size-4" aria-hidden /> {selected.location}
          </p>
          <p className="mt-2 leading-relaxed text-white/90">{selected.description}</p>
          <div className="mt-3 flex items-center gap-3">
            <StarRow stars={record?.bestStars ?? 0} />
            <span className="font-display text-sm text-white/70">
              {record ? `Best: ${record.bestCorrect}/${record.total} correct` : "Not played yet"}
            </span>
          </div>
        </div>
        {locked ? (
          <GameButton icon={Lock} disabled>
            Locked
          </GameButton>
        ) : (
          <GameButton onClick={play} icon={record ? RotateCcw : Play} className="py-3.5 text-xl">
            {record ? "Play Again" : "Play Mission"}
          </GameButton>
        )}
      </section>

      {/* Badge collection */}
      <section className="panel-navy mt-6 flex flex-wrap items-center gap-4 px-5 py-4" aria-label="Badges">
        <h2 className="font-display text-xl font-bold">
          Badges <span className="text-sun">{progress.badges.length}/{ACHIEVEMENTS.length}</span>
        </h2>
        <div className="flex flex-wrap gap-3">
          {ACHIEVEMENTS.map((a) => (
            <AchievementBadge key={a.id} badge={a} unlocked={progress.badges.includes(a.id)} />
          ))}
        </div>
        <p className="text-sm text-white/70 lg:ml-auto">Hover a badge to see how to earn it.</p>
      </section>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        {locked ? (
          <p>This mission is still locked. Complete {previous?.name} first to open the next area of the map!</p>
        ) : record ? (
          <p>Nice work on this one! Play again to beat your score — or try it from the other team&apos;s side.</p>
        ) : selected.id === "phishing" ? (
          <p>Great place to start! Phishing is the #1 trick cyber criminals use. Press Play Mission to choose your team.</p>
        ) : (
          <p>A new area is open! Press Play Mission to choose your team.</p>
        )}
      </DialogueBox>
    </GameScreen>
  );
}
