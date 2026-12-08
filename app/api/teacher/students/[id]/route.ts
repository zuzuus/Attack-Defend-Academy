import { MISSIONS } from "@/data/missions";
import { fail, getSession, ok } from "@/lib/api";
import type { MissionId, Team } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

/** GET /api/teacher/students/:id — one student's results per mission and recent runs. Teachers only. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return fail("Invalid student id", 400);

  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const { data: me, error: meError } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (meError) {
    console.error("Teacher check error:", meError);
    return fail("Failed to check access", 500);
  }
  if (me?.role !== "teacher") return fail("Teacher access only", 403);

  const [profile, attempts] = await Promise.all([
    supabase.from("profiles").select("id, display_name, role").eq("id", id).maybeSingle(),
    supabase
      .from("mission_attempts")
      .select("id, mission_id, team, correct, total, stars, xp_earned, created_at")
      .eq("user_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (profile.error || attempts.error) {
    console.error("Student detail error:", profile.error ?? attempts.error);
    return fail("Failed to load student", 500);
  }
  if (!profile.data) return fail("Student not found", 404);

  const rows = (attempts.data ?? []) as AttemptRow[];

  const missions = MISSIONS.map((m) => {
    const mine = rows.filter((a) => a.mission_id === m.id);
    const score = (team: Team) => {
      const t = mine.filter((a) => a.team === team);
      return t.length ? Math.max(...t.map((a) => Math.round((a.correct / a.total) * 100))) : null;
    };
    return {
      missionId: m.id,
      name: m.name,
      attempts: mine.length,
      bestStars: Math.max(0, ...mine.map((a) => a.stars)),
      bestScoreBlue: score("blue"),
      bestScoreRed: score("red"),
    };
  });

  return ok({
    student: { id: profile.data.id, displayName: profile.data.display_name ?? "Cadet" },
    missions,
    recent: rows.slice(0, 10).map((a) => ({
      id: a.id,
      missionId: a.mission_id,
      team: a.team,
      correct: a.correct,
      total: a.total,
      xpEarned: a.xp_earned,
      createdAt: a.created_at,
    })),
  });
}
