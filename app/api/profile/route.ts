import { fail, getSession, ok, readJson } from "@/lib/api";

/** GET /api/profile — the signed-in player's profile. */
export async function GET() {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Profile read error:", error);
    return fail("Failed to load profile", 500);
  }
  if (!data) return fail("Profile not found", 404);

  return ok({
    id: data.id,
    email: user.email ?? null,
    displayName: data.display_name ?? "Cadet",
    role: data.role === "teacher" ? "teacher" : "student",
    createdAt: data.created_at,
  });
}

/** PATCH /api/profile — change the display name. Body: { displayName } */
export async function PATCH(request: Request) {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const body = await readJson(request);
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  if (displayName.length < 2 || displayName.length > 24) {
    return fail("Display name must be 2–24 characters", 400);
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: displayName })
    .eq("id", user.id)
    .select("display_name")
    .maybeSingle();

  if (error) {
    console.error("Profile update error:", error);
    return fail("Failed to update profile", 500);
  }
  if (!data) return fail("Profile not found", 404);

  return ok({ displayName: data.display_name });
}
