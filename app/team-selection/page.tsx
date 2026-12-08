"use client";

import { useRouter } from "next/navigation";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import PixelSprite from "@/components/PixelSprite";
import { getMission } from "@/data/missions";
import { startMission, useProgress } from "@/lib/progress";
import type { Team } from "@/lib/types";

const TEAMS = [
  {
    id: "red" as Team,
    name: "Red Team",
    role: "Attacker",
    sprite: "hackerLaptop" as const,
    top: "bg-[#b52f47]",
    glow: "bg-[#d94a63]",
    button: "red" as const,
    description:
      "Explore how cyberattacks happen through safe simulations. Discover common security weaknesses and understand attacker behaviour.",
  },
  {
    id: "blue" as Team,
    name: "Blue Team",
    role: "Defender",
    sprite: "defender" as const,
    top: "bg-[#3561c4]",
    glow: "bg-[#5585e3]",
    button: "blue" as const,
    description:
      "Detect suspicious activities, investigate threats and protect systems. Learn how to make smart security decisions.",
  },
];

export default function TeamSelectionPage() {
  const router = useRouter();
  const mission = getMission(useProgress().missionId);

  const choose = (team: Team) => {
    startMission(team);
    router.push("/gameplay");
  };

  return (
    <GameScreen back={{ href: "/missions", label: "Missions" }}>
      <Ribbon>Choose Your Role</Ribbon>
      {mission && (
        <p className="mt-4 text-center font-display text-lg font-bold text-lavender">
          Mission {mission.number}: {mission.name}
        </p>
      )}

      <div className="mx-auto mt-5 grid max-w-4xl gap-6 md:grid-cols-2">
        {TEAMS.map((t) => (
          <article key={t.id} className="panel-cream group flex flex-col overflow-hidden transition-transform duration-100 hover:-translate-y-1">
            {/* Coloured header with the character */}
            <div className={`relative m-1.5 mb-0 flex flex-col items-center rounded-t-md border-b-[3px] border-[#1d1b44] pb-3 pt-3 text-white ${t.top}`}>
              <h2 className="pixel-title text-3xl sm:text-4xl">{t.name}</h2>
              <p className="font-display text-xl font-bold [text-shadow:0_2px_0_#1d1b44]">({t.role})</p>
              <div className="relative mt-2 flex size-44 items-center justify-center">
                <div className={`absolute inset-3 rounded-full ${t.glow} opacity-70`} />
                <span className="absolute left-3 top-8 animate-twinkle font-display text-2xl text-sun">✦</span>
                <span className="absolute right-4 top-4 animate-twinkle font-display text-xl text-cream [animation-delay:0.8s]">✦</span>
                <PixelSprite
                  name={t.sprite}
                  scale={8}
                  label={`${t.role} character`}
                  className="relative transition-transform group-hover:-translate-y-1.5"
                />
              </div>
            </div>

            <div className="flex flex-1 flex-col items-center p-5 pt-4 text-center">
              <p className="text-[17px] font-bold leading-relaxed">{t.description}</p>
              <GameButton variant={t.button} onClick={() => choose(t.id)} className="mt-5 w-44 text-xl">
                Select
              </GameButton>
            </div>
          </article>
        ))}
      </div>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        <p>
          Red Team plays the attacker in a safe, pretend training lab — no real hacking, just learning their tricks. Blue Team plays the
          defender who spots and stops them. You can try both!
        </p>
      </DialogueBox>
    </GameScreen>
  );
}
