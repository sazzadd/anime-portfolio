import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true });
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || message.length < 10 || message.length > 5000) {
    return NextResponse.json({ error: "Please add a name, valid email, and a message of at least 10 characters." }, { status: 400 });
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "The contact inbox is not connected yet. Please email Sazzad Hossain directly." }, { status: 503 });
  }
  const { error } = await supabaseAdmin().from("contact_messages").insert({
    name,
    email,
    subject: typeof body.subject === "string" ? body.subject.trim().slice(0, 160) : null,
    message,
    status: "new",
  });
  if (error) {
    console.error("Contact message insert failed", error);
    return NextResponse.json({ error: "Message could not be saved right now. Please email Sazzad Hossain directly." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
