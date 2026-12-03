import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
const allowedKeys = ["displayName", "heroLine", "heroIntro", "availability", "email"];

export async function PUT(request: Request) {
  try {
    requireAdmin();
    const body = await request.json();
    const entries = allowedKeys
      .filter((key) => typeof body[key] === "string")
      .map((key) => ({ key, value: body[key].trim() }));
    const { error } = await supabaseAdmin().from("site_settings").upsert(entries, { onConflict: "key" });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save settings." }, { status: unauthorized ? 401 : 503 });
  }
}
