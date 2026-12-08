import { Lock } from "lucide-react";
import { DIFFICULTY_STYLE, type Mission } from "@/data/missions";
import PixelSprite from "./PixelSprite";

interface Props {
  mission: Mission;
  stars: number;
  locked: boolean;
  completed: boolean;
  selected: boolean;
  onSelect: () => void;
}

export function StarRow({ stars, scale = 3 }: { stars: number; scale?: number }) {
  return (
    <div className="flex gap-1" aria-label={`${stars} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <PixelSprite key={i} name="star" scale={scale} palette={i < stars ? undefined : { y: "#8A87B5" }} />
      ))}
    </div>
  );
}

export default function MissionCard({ mission, stars, locked, completed, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`panel-cream group flex flex-col overflow-hidden text-left transition-transform duration-100 hover:-translate-y-1 ${
        selected ? "-translate-y-1 outline-4 outline-offset-2 outline-sun" : ""
      }`}
    >
      {/* Illustration tile */}
      <div
        className="relative m-1.5 mb-0 flex h-32 items-center justify-center overflow-hidden rounded-t-md border-b-[3px] border-[#1d1b44]"
        style={{ backgroundColor: mission.tint }}
      >
        <div className="absolute inset-x-0 bottom-0 h-7 bg-black/15" />
        <PixelSprite
          name={mission.sprite}
          scale={5}
          className={`relative transition-transform group-hover:scale-110 ${locked ? "opacity-75" : ""}`}
        />
        <span className="absolute left-2 top-2 rounded bg-[#1d1b44] px-2 font-display text-sm font-bold text-cream">
          {String(mission.number).padStart(2, "0")}
        </span>
        {locked && (
          <span className="absolute right-2 top-2 rounded border-2 border-[#1d1b44] bg-cream p-1">
            <Lock className="size-3.5" strokeWidth={3} aria-label="Locked" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 pt-2">
        <h3 className="font-display text-xl font-bold">{mission.name}</h3>
        <p className="text-sm font-semibold text-ink/70">{mission.topic}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className={`rounded border-2 border-[#1d1b44] px-2 font-display text-sm font-bold ${DIFFICULTY_STYLE[mission.difficulty]}`}>
            {mission.difficulty}
          </span>
          <StarRow stars={stars} scale={2.5} />
        </div>
        <div className="mt-2 border-t-2 border-dashed border-ink/20 pt-1.5 font-display text-sm font-bold">
          {locked ? (
            <span className="text-ink/50">Locked</span>
          ) : completed ? (
            <span className="text-mint-dark">✓ Completed</span>
          ) : (
            <span className="text-rose-dark">★ New mission</span>
          )}
        </div>
      </div>
    </button>
  );
}
