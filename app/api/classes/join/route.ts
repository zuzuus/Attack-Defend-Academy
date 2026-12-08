import { fail, getSession, ok, readJson } from "@/lib/api";

/** POST /api/classes/join — join a class with its code. Body: { code } */
export async function POST(request: Request) {
  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const body = await readJson(request);
  const code = typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
  if (!/^[A-Z0-9]{6}$/.test(code)) return fail("A class code is 6 letters and numbers", 400);

  const { data, error } = await supabase.rpc("ada_join_class", { code });

  if (error) {
    console.error("Join class error:", error);
    return fail("Failed to join class", 500);
  }

  const joined = (data as { class_id: string; class_name: string }[] | null)?.[0];
  if (!joined) return fail("No class uses that code", 404);

  return ok({ id: joined.class_id, name: joined.class_name });
}
