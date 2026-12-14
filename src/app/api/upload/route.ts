import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { authorize } from "@/lib/auth";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const auth = await authorize("media.add"); if (!auth.user) return NextResponse.json({ error: "Not authorised" }, { status: auth.status });
  try {
    const form = await request.formData(); const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Select a file to upload." }, { status: 400 });
    if (!["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"].includes(file.type)) return NextResponse.json({ error: "Only image files are supported." }, { status: 400 });
    if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Image must be smaller than 4 MB for reliable Vercel uploads." }, { status: 400 });
    let url = "";
    if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
      const blob = await put(`monoline/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`, file, { access: "public", addRandomSuffix: true }); url = blob.url;
    } else {
      if (process.env.VERCEL) return NextResponse.json({ error: "Connect a Vercel Blob store (BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN) to this project and redeploy before uploading media." }, { status: 503 });
      const dir = path.join(process.cwd(), "public", "uploads"); await mkdir(dir, { recursive: true });
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`; await writeFile(path.join(dir, safeName), Buffer.from(await file.arrayBuffer())); url = `/uploads/${safeName}`;
    }
    const media = await prisma.media.create({ data: { name: file.name, url, mimeType: file.type, size: file.size, uploadedBy: auth.user.id } });
    return NextResponse.json(media, { status: 201 });
  } catch (error) { console.error("Media upload failed", error); return NextResponse.json({ error: "Media upload failed." }, { status: 500 }); }
}
