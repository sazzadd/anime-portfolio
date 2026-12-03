import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  try {
    requireAdmin();
    const { id, status } = await request.json();
    if (typeof id !== "string" || !["new", "read", "archived"].includes(status)) {
      return NextResponse.json({ error: "A valid message id and status are required." }, { status: 400 });
    }
    const { error } = await supabaseAdmin().from("contact_messages").update({ status }).eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update message." }, { status: unauthorized ? 401 : 503 });
  }
}
