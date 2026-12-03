import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  try {
    requireAdmin();
    const supabase = supabaseAdmin();
    const [projects, messages, views, settings] = await Promise.all([
      supabase.from("projects").select("*").order("sort_order"),
      supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("page_views").select("total").eq("id", 1).maybeSingle(),
      supabase.from("site_settings").select("key,value"),
    ]);
    const error = projects.error ?? messages.error ?? views.error ?? settings.error;
    if (error) throw error;
    return NextResponse.json({
      projects: projects.data ?? [],
      messages: messages.data ?? [],
      pageViews: views.data?.total ?? 0,
      settings: Object.fromEntries((settings.data ?? []).map((row) => [row.key, row.value])),
    });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load dashboard." }, { status: unauthorized ? 401 : 503 });
  }
}
