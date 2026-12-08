import { fail, getSession, ok } from "@/lib/api";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** DELETE /api/classes/:id — a teacher deletes their own class (memberships go with it). */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return fail("Invalid class id", 400);

  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  // RLS only lets the owner delete; anyone else matches no rows.
  const { data, error } = await supabase.from("classes").delete().eq("id", id).select("id");

  if (error) {
    console.error("Class delete error:", error);
    return fail("Failed to delete class", 500);
  }
  if (!data.length) return fail("Class not found", 404);

  return ok({ id });
}
