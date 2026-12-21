import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { put } from "@vercel/blob";

const MAX_SIZE = 3 * 1024 * 1024;

// نوع فایل از روی محتوای واقعیش تشخیص داده می‌شه، نه اسمش
function detectExt(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(1, 4).toString() === "PNG") return "png";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "webp";
  return null;
}

// POST /api/upload (multipart، فیلد file)
export async function POST(request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ message: "فایلی انتخاب نشده" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ message: "حجم عکس باید کمتر از ۳ مگابایت باشه" }, { status: 400 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = detectExt(buffer);
  if (!ext) {
    return NextResponse.json({ message: "فقط عکس JPG، PNG یا WEBP قبول می‌شه" }, { status: 400 });
  }

  const name = `${randomUUID()}.${ext}`;

  // روی Vercel: Blob. روی کامپیوتر خودتان (بدون توکن): پوشه‌ی db/uploads
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, buffer, { access: "public", contentType: `image/${ext === "jpg" ? "jpeg" : ext}` });
    return NextResponse.json({ url: blob.url }, { status: 201 });
  }

  const dir = path.join(process.cwd(), "db", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buffer);

  return NextResponse.json({ url: `/api/uploads/${name}` }, { status: 201 });
}
