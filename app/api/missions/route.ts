import { NextResponse, connection } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  // Always read live data instead of a prerendered response.
  await connection();

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const { data, error } = await supabase
      .from("missions")
      .select(
        "id, number, name, difficulty, topic, description, sprite, tint, location, featured"
      )
      .order("number", { ascending: true });

    if (error) {
      throw error;
    }

    return NextResponse.json(
      {
        success: true,
        data: data ?? [],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Database error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve missions",
      },
      { status: 500 }
    );
  }
}