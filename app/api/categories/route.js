import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

// GET /api/categories — عمومی، برای فیلتر فروشگاه و منوی هدر
export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ categories });
}

// POST /api/categories — فقط مدیر
export async function POST(request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  const { name } = await request.json();
  if (!name || !name.trim()) {
    return NextResponse.json({ message: "اسم دسته‌بندی الزامی است" }, { status: 400 });
  }

  const existing = await prisma.category.findUnique({ where: { name: name.trim() } });
  if (existing) {
    return NextResponse.json({ message: "این دسته‌بندی از قبل وجود دارد" }, { status: 409 });
  }

  const category = await prisma.category.create({ data: { name: name.trim() } });
  return NextResponse.json({ category }, { status: 201 });
}
