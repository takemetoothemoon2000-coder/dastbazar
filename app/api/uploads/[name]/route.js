import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(request, { params }) {
  const match = /^[a-f0-9-]+\.(jpg|png|webp)$/.exec(params.name);
  if (!match) return new NextResponse(null, { status: 404 });
  try {
    const file = await readFile(path.join(process.cwd(), "db", "uploads", params.name));
    return new NextResponse(file, {
      headers: { "Content-Type": types[match[1]], "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
