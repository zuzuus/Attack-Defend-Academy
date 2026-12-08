import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Every API route answers with { success, data } or { success: false, error }. */
export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function fail(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

/**
 * Supabase client acting as the signed-in user (from the auth cookies),
 * so Row Level Security applies to every query.
 */
export async function getSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

/** Parse a JSON body, returning null instead of throwing on bad input. */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
