import { fail, getSession, ok } from "@/lib/api";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** DELETE /api/classes/:id/membership — leave a class. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return fail("Invalid class id", 400);

  const { supabase, user } = await getSession();
  if (!user) return fail("Not signed in", 401);

  const { data, error } = await supabase
    .from("class_members")
    .delete()
    .eq("class_id", id)
    .eq("user_id", user.id)
    .select("class_id");

  if (error) {
    console.error("Leave class error:", error);
    return fail("Failed to leave class", 500);
  }
  if (!data.length) return fail("You are not in that class", 404);

  return ok({ id });
}
