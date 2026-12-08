import { fail, getSession, ok, readJson } from "@/lib/api";

// No 0/O or 1/I, so codes are easy to read out in class.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function newJoinCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

/**
 * GET /api/classes — classes the player has joined, and (for teachers)
 * the classes they own with join codes and member counts.
 */
export async function GET() {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const [owned, joined] = await Promise.all([
    supabase.from("classes").select("id, name, join_code, created_at").eq("teacher_id", user.id).order("created_at"),
    supabase.from("class_members").select("joined_at, classes (id, name)").eq("user_id", user.id).order("joined_at"),
  ]);

  if (owned.error || joined.error) {
    console.error("Classes read error:", owned.error ?? joined.error);
    return fail("Failed to load classes", 500);
  }

  const ownedIds = owned.data.map((c) => c.id);
  const counts = new Map<string, number>();
  if (ownedIds.length) {
    const members = await supabase.from("class_members").select("class_id").in("class_id", ownedIds);
    if (members.error) {
      console.error("Class members read error:", members.error);
      return fail("Failed to load classes", 500);
    }
    for (const m of members.data) counts.set(m.class_id, (counts.get(m.class_id) ?? 0) + 1);
  }

  return ok({
    owned: owned.data.map((c) => ({
      id: c.id,
      name: c.name,
      joinCode: c.join_code,
      members: counts.get(c.id) ?? 0,
      createdAt: c.created_at,
    })),
    joined: joined.data.flatMap((m) => {
      const c = m.classes as unknown as { id: string; name: string } | null;
      return c ? [{ id: c.id, name: c.name, joinedAt: m.joined_at }] : [];
    }),
  });
}

/** POST /api/classes — teachers create a class. Body: { name } */
export async function POST(request: Request) {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (me?.role !== "teacher") return fail("Teacher access only", 403);

  const body = await readJson(request);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 40) return fail("Class name must be 2–40 characters", 400);

  // A clash with an existing code is very unlikely; try a few times.
  for (let i = 0; i < 5; i++) {
    const { data, error } = await supabase
      .from("classes")
      .insert({ name, join_code: newJoinCode(), teacher_id: user.id })
      .select("id, name, join_code, created_at")
      .single();

    if (!error) {
      return ok({ id: data.id, name: data.name, joinCode: data.join_code, members: 0, createdAt: data.created_at }, 201);
    }
    if (error.code !== "23505") {
      console.error("Class create error:", error);
      return fail("Failed to create class", 500);
    }
  }
  return fail("Failed to create class, please try again", 500);
}
