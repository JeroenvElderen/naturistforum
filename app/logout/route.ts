import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient(); // ✅ await here
  await supabase.auth.signOut();

  // Redirect back to login on the same origin (no env var needed)
  const url = new URL("/login", request.url);
  return NextResponse.redirect(url);
}