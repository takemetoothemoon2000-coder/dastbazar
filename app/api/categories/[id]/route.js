import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

// DELETE /api/categories/3 — فقط مدیر
export async function DELETE(request, { params }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز" }, { status: 401 });
  }

  await prisma.category.delete({ where: { id: Number(params.id) } });
  return NextResponse.json({ message: "دسته‌بندی حذف شد" });
}
