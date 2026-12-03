import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    requireAdmin();
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    if (!title || !slug) return NextResponse.json({ error: "Title and slug are required." }, { status: 400 });

    const record = {
      slug,
      title,
      category: String(body.category ?? "Project"),
      summary: String(body.summary ?? ""),
      details: Array.isArray(body.details) ? body.details : [],
      stack: Array.isArray(body.stack) ? body.stack : [],
      cover_url: body.cover_url ? String(body.cover_url) : null,
      live_url: body.live_url ? String(body.live_url) : null,
      github_url: body.github_url ? String(body.github_url) : null,
      featured: Boolean(body.featured),
      published: Boolean(body.published),
      sort_order: Number(body.sort_order ?? 99),
    };
    const { data, error } = await supabaseAdmin().from("projects").insert(record).select().single();
    if (error) throw error;
    return NextResponse.json({ project: data }, { status: 201 });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save project." }, { status: unauthorized ? 401 : 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    requireAdmin();
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "Project id is required." }, { status: 400 });
    const allowed = ["title", "slug", "category", "summary", "details", "stack", "cover_url", "live_url", "github_url", "featured", "published", "sort_order"];
    const update = Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)));
    const { data, error } = await supabaseAdmin().from("projects").update(update).eq("id", id).select().single();
    if (error) throw error;
    return NextResponse.json({ project: data });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update project." }, { status: unauthorized ? 401 : 503 });
  }
}

export async function DELETE(request: Request) {
  try {
    requireAdmin();
    const { id } = await request.json();
    if (typeof id !== "string" || !id) return NextResponse.json({ error: "Project id is required." }, { status: 400 });
    const { error } = await supabaseAdmin().from("projects").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete project." }, { status: unauthorized ? 401 : 503 });
  }
}
