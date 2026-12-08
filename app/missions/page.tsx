"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, MapPin, Play, RotateCcw } from "lucide-react";
import AchievementBadge from "@/components/AchievementBadge";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import MissionCard, { StarRow } from "@/components/MissionCard";
import PixelSprite from "@/components/PixelSprite";
import { ACHIEVEMENTS } from "@/data/achievements";
import { DIFFICULTY_STYLE, MISSIONS, type Mission } from "@/data/missions";
import { SPRITES } from "@/data/sprites";
import { isUnlocked, selectMission, useProgress } from "@/lib/progress";

/**
 * Combine database rows with the built-in mission data. The game's questions
 * and sprites live in the code, so only rows for known missions are kept, and
 * any missing or unknown field falls back to the built-in value.
 */
function toMissions(rows: unknown[]): Mission[] {
  const merged = rows.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const data = row as Partial<Mission>;
    const local = MISSIONS.find((m) => m.id === data.id);
    if (!local) return [];
    return [
      {
        ...local,
        name: typeof data.name === "string" && data.name ? data.name : local.name,
        topic: typeof data.topic === "string" && data.topic ? data.topic : local.topic,
        description:
          typeof data.description === "string" && data.description ? data.description : local.description,
        location: typeof data.location === "string" && data.location ? data.location : local.location,
        tint: typeof data.tint === "string" && data.tint ? data.tint : local.tint,
        sprite: data.sprite && data.sprite in SPRITES ? data.sprite : local.sprite,
        difficulty: data.difficulty && data.difficulty in DIFFICULTY_STYLE ? data.difficulty : local.difficulty,
        featured: typeof data.featured === "boolean" ? data.featured : local.featured,
      },
    ];
  });
  return merged.length > 0 ? merged.sort((a, b) => a.number - b.number) : MISSIONS;
}

export default function MissionsPage() {
  const router = useRouter();
  const progress = useProgress();

  // API state
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Selected mission state
  const [selectedId, setSelectedId] =
    useState<Mission["id"] | null>(null);

  // Retrieve missions from REST API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchMissions() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/missions", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("Invalid API response");
        }

        if (controller.signal.aborted) return;

        const list = toMissions(result.data);
        setMissions(list);

        setSelectedId((current) =>
          list.some((m) => m.id === current) ? current : list[0]?.id ?? null
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Mission API error:", err);
        setError("Unable to load missions. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMissions();

    return () => controller.abort();
  }, [retryCount]);

  // Loading state
  if (loading) {
    return (
      <GameScreen back={{ href: "/", label: "Menu" }}>
        <Ribbon>Select a Mission</Ribbon>

        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p role="status">Loading missions...</p>
        </DialogueBox>
      </GameScreen>
    );
  }

  // Error state
  if (error) {
    return (
      <GameScreen back={{ href: "/", label: "Menu" }}>
        <Ribbon>Select a Mission</Ribbon>

        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p role="alert">{error}</p>
        </DialogueBox>

        <div className="mt-6 flex justify-center">
          <GameButton
            icon={RotateCcw}
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </GameButton>
        </div>
      </GameScreen>
    );
  }

  // Empty state
  if (missions.length === 0) {
    return (
      <GameScreen back={{ href: "/", label: "Menu" }}>
        <Ribbon>Select a Mission</Ribbon>

        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p>No missions are currently available.</p>
        </DialogueBox>
      </GameScreen>
    );
  }

  // Mission and progress logic
  const ORDER = missions.map((m) => m.id);

  const selected =
    missions.find((m) => m.id === selectedId) ?? missions[0];

  const record = progress.missions[selected.id];
  const locked = !isUnlocked(progress, ORDER, selected.id);
  const previous = missions[selected.number - 2];

  const play = () => {
    if (locked) return;

    selectMission(selected.id);
    router.push("/team-selection");
  };

  return (
    <GameScreen back={{ href: "/", label: "Menu" }}>
      <Ribbon>Select a Mission</Ribbon>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {missions.map((m) => (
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
      <section
        key={selected.id}
        className="panel-navy mt-8 grid animate-pop gap-5 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center"
      >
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

            <span
              className={`rounded border-2 border-[#1d1b44] px-2 font-display text-sm font-bold ${DIFFICULTY_STYLE[selected.difficulty]}`}
            >
              {selected.difficulty}
            </span>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-lavender">
            <MapPin className="size-4" aria-hidden />
            {selected.location}
          </p>

          <p className="mt-2 leading-relaxed text-white/90">
            {selected.description}
          </p>

          <div className="mt-3 flex items-center gap-3">
            <StarRow stars={record?.bestStars ?? 0} />

            <span className="font-display text-sm text-white/70">
              {record
                ? `Best: ${record.bestCorrect}/${record.total} correct`
                : "Not played yet"}
            </span>
          </div>
        </div>

        {locked ? (
          <GameButton icon={Lock} disabled>
            Locked
          </GameButton>
        ) : (
          <GameButton
            onClick={play}
            icon={record ? RotateCcw : Play}
            className="py-3.5 text-xl"
          >
            {record ? "Play Again" : "Play Mission"}
          </GameButton>
        )}
      </section>

      {/* Badge collection */}
      <section
        className="panel-navy mt-6 flex flex-wrap items-center gap-4 px-5 py-4"
        aria-label="Badges"
      >
        <h2 className="font-display text-xl font-bold">
          Badges{" "}
          <span className="text-sun">
            {progress.badges.length}/{ACHIEVEMENTS.length}
          </span>
        </h2>

        <div className="flex flex-wrap gap-3">
          {ACHIEVEMENTS.map((a) => (
            <AchievementBadge
              key={a.id}
              badge={a}
              unlocked={progress.badges.includes(a.id)}
            />
          ))}
        </div>

        <p className="text-sm text-white/70 lg:ml-auto">
          Hover a badge to see how to earn it.
        </p>
      </section>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        {locked ? (
          <p>
            This mission is still locked. Complete {previous?.name} first
            to open the next area of the map!
          </p>
        ) : record ? (
          <p>
            Nice work on this one! Play again to beat your score — or
            try it from the other team&apos;s side.
          </p>
        ) : selected.id === "phishing" ? (
          <p>
            Great place to start! Phishing is the #1 trick cyber
            criminals use. Press Play Mission to choose your team.
          </p>
        ) : (
          <p>
            A new area is open! Press Play Mission to choose your team.
          </p>
        )}
      </DialogueBox>
    </GameScreen>
  );
}