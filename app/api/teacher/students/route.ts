import { fail, getSession, ok } from "@/lib/api";
import { levelOf } from "@/lib/scoring";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/teacher/students?classId= — every student's progress, or only the
 * students in one of the teacher's classes. Teachers only.
 */
export async function GET(request: Request) {
  const classId = new URL(request.url).searchParams.get("classId");
  if (classId && !UUID.test(classId)) return fail("Invalid class id", 400);

  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const { data: me, error: meError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (meError) {
    console.error("Teacher check error:", meError);
    return fail("Failed to check access", 500);
  }
  if (me?.role !== "teacher") return fail("Teacher access only", 403);

  // Limit to one class: RLS only returns members of classes this teacher owns.
  let memberIds: string[] | null = null;
  if (classId) {
    const members = await supabase.from("class_members").select("user_id").eq("class_id", classId);
    if (members.error) {
      console.error("Class members read error:", members.error);
      return fail("Failed to load class", 500);
    }
    memberIds = members.data.map((m) => m.user_id);
    if (!memberIds.length) return ok({ students: [] });
  }

  // RLS lets teachers read every profile and attempt.
  let profileQuery = supabase.from("profiles").select("id, display_name, role, created_at").eq("role", "student");
  let attemptQuery = supabase.from("mission_attempts").select("user_id, mission_id, correct, total, stars, xp_earned, created_at");
  if (memberIds) {
    profileQuery = profileQuery.in("id", memberIds);
    attemptQuery = attemptQuery.in("user_id", memberIds);
  }
  const [profiles, attempts] = await Promise.all([profileQuery, attemptQuery]);

  if (profiles.error || attempts.error) {
    console.error("Teacher dashboard error:", profiles.error ?? attempts.error);
    return fail("Failed to load students", 500);
  }

  const students = profiles.data.map((p) => {
    const mine = attempts.data.filter((a) => a.user_id === p.id);
    const totalXp = mine.reduce((n, a) => n + a.xp_earned, 0);
    const correct = mine.reduce((n, a) => n + a.correct, 0);
    const total = mine.reduce((n, a) => n + a.total, 0);
    const last = mine.reduce<string | null>((d, a) => (!d || a.created_at > d ? a.created_at : d), null);

    return {
      id: p.id,
      displayName: (p.display_name as string | null) ?? "Cadet",
      joinedAt: p.created_at,
      attempts: mine.length,
      missionsCompleted: new Set(mine.map((a) => a.mission_id)).size,
      totalXp,
      level: levelOf(totalXp),
      averageScore: total ? Math.round((correct / total) * 100) : null,
      lastActive: last,
    };
  });

  students.sort((a, b) => b.totalXp - a.totalXp || a.displayName.localeCompare(b.displayName));

  return ok({ students });
}
