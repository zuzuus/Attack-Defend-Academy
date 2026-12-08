import { MISSIONS } from "@/data/missions";
import { QUESTIONS } from "@/data/questions";
import { fail, getSession, ok, readJson } from "@/lib/api";
import { levelOf, starsFor, xpFor } from "@/lib/scoring";
import type { MissionId, Team } from "@/lib/types";

const MISSION_IDS = new Set<string>(MISSIONS.map((m) => m.id));

interface AttemptRow {
  id: string;
  mission_id: MissionId;
  team: Team;
  correct: number;
  total: number;
  stars: number;
  xp_earned: number;
  created_at: string;
}

/** GET /api/progress — the signed-in player's attempts plus a summary per mission. */
export async function GET() {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const { data, error } = await supabase
    .from("mission_attempts")
    .select("id, mission_id, team, correct, total, stars, xp_earned, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Progress read error:", error);
    return fail("Failed to load progress", 500);
  }

  const attempts = (data ?? []) as AttemptRow[];
  const totalXp = attempts.reduce((n, a) => n + a.xp_earned, 0);

  const missions = MISSIONS.map((m) => {
    const mine = attempts.filter((a) => a.mission_id === m.id);
    return {
      missionId: m.id,
      name: m.name,
      attempts: mine.length,
      bestStars: Math.max(0, ...mine.map((a) => a.stars)),
      bestScore: mine.length ? Math.max(...mine.map((a) => Math.round((a.correct / a.total) * 100))) : null,
      bestCorrect: Math.max(0, ...mine.map((a) => a.correct)),
      total: QUESTIONS[m.id].blue.length,
      teams: Array.from(new Set(mine.map((a) => a.team))),
    };
  });

  return ok({
    summary: {
      totalXp,
      level: levelOf(totalXp),
      attempts: attempts.length,
      missionsCompleted: missions.filter((m) => m.attempts > 0).length,
      totalStars: missions.reduce((n, m) => n + m.bestStars, 0),
      perfectRuns: attempts.filter((a) => a.correct === a.total).length,
    },
    missions,
    attempts: attempts.slice(0, 20).map((a) => ({
      id: a.id,
      missionId: a.mission_id,
      team: a.team,
      correct: a.correct,
      total: a.total,
      stars: a.stars,
      xpEarned: a.xp_earned,
      createdAt: a.created_at,
    })),
  });
}

/**
 * POST /api/progress — record a finished mission.
 * Body: { missionId, team, correct, total }. Stars and XP are worked out here, not trusted from the client.
 */
export async function POST(request: Request) {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const body = await readJson(request);
  const missionId = body?.missionId;
  const team = body?.team;
  const correct = body?.correct;
  const total = body?.total;

  if (typeof missionId !== "string" || !MISSION_IDS.has(missionId)) {
    return fail("Unknown mission", 400);
  }
  if (team !== "red" && team !== "blue") {
    return fail("Team must be red or blue", 400);
  }
  const questionCount = QUESTIONS[missionId as MissionId][team].length;
  if (total !== questionCount) {
    return fail(`This mission has ${questionCount} questions`, 400);
  }
  if (!Number.isInteger(correct) || (correct as number) < 0 || (correct as number) > questionCount) {
    return fail(`Correct answers must be between 0 and ${questionCount}`, 400);
  }

  const score = correct as number;
  const { data, error } = await supabase
    .from("mission_attempts")
    .insert({
      user_id: user.id,
      mission_id: missionId,
      team,
      correct: score,
      total: questionCount,
      stars: starsFor(score, questionCount),
      xp_earned: xpFor(score, questionCount),
    })
    .select("id, stars, xp_earned, created_at")
    .single();

  if (error) {
    console.error("Progress save error:", error);
    return fail("Failed to save progress", 500);
  }

  return ok(
    { id: data.id, stars: data.stars, xpEarned: data.xp_earned, createdAt: data.created_at },
    201,
  );
}
