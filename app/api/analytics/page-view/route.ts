import { NextResponse } from "next/server";
import { hasSupabaseConfig, supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST() {
  if (!hasSupabaseConfig()) return NextResponse.json({ ok: true, tracked: false });
  const { error } = await supabaseAdmin().rpc("increment_page_views");
  if (error) {
    console.error("Page view counter failed", error);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return NextResponse.json({ ok: true, tracked: true });
}
