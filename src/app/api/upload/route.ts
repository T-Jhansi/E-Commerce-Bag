import { NextResponse } from "next/server";
import { put } from "@vercel/blob";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const MAX_SIZE = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

async function isAdmin(authorization: string | null): Promise<boolean> {
  if (!authorization || !API_URL) return false;
  try {
    const res = await fetch(`${API_URL}/api/admin/verify`, {
      headers: { Authorization: authorization },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const authorized = await isAdmin(request.headers.get("authorization"));
  if (!authorized) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Only JPEG, PNG, WEBP or GIF images are allowed" }, { status: 415 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Image must be under 8MB" }, { status: 413 });
  }

  try {
    const blob = await put(`products/${Date.now()}-${file.name}`, file, {
      access: "public",
      addRandomSuffix: true,
    });
    return NextResponse.json({ url: blob.url });
  } catch (err) {
    return NextResponse.json({ error: "Upload failed", detail: String(err) }, { status: 502 });
  }
}
