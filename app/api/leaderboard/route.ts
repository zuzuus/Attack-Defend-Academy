import { fail, getSession, ok } from "@/lib/api";
import { levelOf } from "@/lib/scoring";

interface LeaderboardRow {
  rank: number;
  display_name: string;
  total_xp: number;
  missions_completed: number;
  is_me: boolean;
}

/** GET /api/leaderboard?limit=10 — top players by XP. Signed-in players only. */
export async function GET(request: Request) {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const raw = Number(new URL(request.url).searchParams.get("limit") ?? 10);
  const limit = Number.isInteger(raw) ? Math.min(Math.max(raw, 1), 50) : 10;

  const { data, error } = await supabase.rpc("ada_leaderboard", { max_rows: limit });

  if (error) {
    console.error("Leaderboard error:", error);
    return fail("Failed to load leaderboard", 500);
  }

  const players = ((data ?? []) as LeaderboardRow[]).map((r) => ({
    rank: Number(r.rank),
    displayName: r.display_name,
    totalXp: Number(r.total_xp),
    level: levelOf(Number(r.total_xp)),
    missionsCompleted: Number(r.missions_completed),
    isMe: r.is_me,
  }));

  return ok({ players });
}
