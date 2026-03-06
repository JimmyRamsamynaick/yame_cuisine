import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  const file = form.get("file") as unknown as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const safeName = String(file.name)
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-");
  const filename = `${Date.now()}-${safeName}`;
  const dest = path.join(uploadDir, filename);
  await fs.promises.writeFile(dest, buffer);
  const urlPath = "/uploads/" + filename;
  return NextResponse.json({ url: urlPath });
}
