import type { Achievement } from "@/data/achievements";

/** Round pixel medal. Locked badges are greyed out. */
export default function AchievementBadge({ badge, unlocked, size = "md" }: { badge: Achievement; unlocked: boolean; size?: "md" | "lg" }) {
  const Icon = badge.icon;
  const box = size === "lg" ? "size-16" : "size-11";
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border-[3px] border-[#1d1b44] shadow-[inset_0_3px_0_rgb(255_255_255/0.4),inset_0_-4px_0_rgb(0_0_0/0.2),0_3px_0_#1d1b44] ${box}`}
      style={{ backgroundColor: unlocked ? badge.color : "#6b6f9e" }}
      title={`${badge.name}${unlocked ? "" : " (locked)"} — ${badge.description}`}
      aria-label={`${badge.name}${unlocked ? "" : " (locked)"}`}
    >
      <Icon className={`${size === "lg" ? "size-8" : "size-5"} ${unlocked ? "text-ink" : "text-[#2b2c69]"}`} strokeWidth={2.5} aria-hidden />
    </div>
  );
}
