import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    requireAdmin();
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Images must be smaller than 5 MB." }, { status: 413 });
    const extension = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "webp";
    const path = `${randomUUID()}.${extension}`;
    const supabase = supabaseAdmin();
    const { error } = await supabase.storage.from("project-covers").upload(path, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw error;
    const { data } = supabase.storage.from("project-covers").getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not upload image." }, { status: unauthorized ? 401 : 503 });
  }
}
