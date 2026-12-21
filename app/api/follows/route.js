import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/follows?followerId=5         → لیست فروشنده‌هایی که این کاربر دنبال می‌کنه
// GET /api/follows?targetId=9            → تعداد دنبال‌کننده‌های یه فروشنده
// GET /api/follows?followerId=5&targetId=9 → آیا این کاربر همین فروشنده رو دنبال می‌کنه؟
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const followerId = searchParams.get("followerId");
  const targetId = searchParams.get("targetId");

  if (followerId && targetId) {
    const follow = await prisma.follow.findUnique({
      where: { followerId_targetId: { followerId: Number(followerId), targetId: Number(targetId) } },
    });
    return NextResponse.json({ following: !!follow });
  }

  if (targetId) {
    const count = await prisma.follow.count({ where: { targetId: Number(targetId) } });
    return NextResponse.json({ count });
  }

  if (followerId) {
    const follows = await prisma.follow.findMany({
      where: { followerId: Number(followerId) },
      include: { target: { select: { id: true, name: true, avatar: true, verified: true, city: true } } },
      orderBy: { id: "desc" },
    });
    return NextResponse.json({ follows, targetIds: follows.map((f) => f.targetId) });
  }

  return NextResponse.json({ message: "followerId یا targetId لازمه" }, { status: 400 });
}

// POST /api/follows — دنبال کردن یه فروشنده
export async function POST(request) {
  const { followerId, targetId } = await request.json();
  if (!followerId || !targetId) {
    return NextResponse.json({ message: "followerId و targetId لازمه" }, { status: 400 });
  }
  if (Number(followerId) === Number(targetId)) {
    return NextResponse.json({ message: "نمی‌تونی خودت رو دنبال کنی" }, { status: 400 });
  }

  const follow = await prisma.follow.upsert({
    where: { followerId_targetId: { followerId: Number(followerId), targetId: Number(targetId) } },
    create: { followerId: Number(followerId), targetId: Number(targetId) },
    update: {},
  });

  return NextResponse.json({ follow }, { status: 201 });
}

// DELETE /api/follows?followerId=5&targetId=9 — آنفالو
export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const followerId = searchParams.get("followerId");
  const targetId = searchParams.get("targetId");
  if (!followerId || !targetId) {
    return NextResponse.json({ message: "followerId و targetId لازمه" }, { status: 400 });
  }

  await prisma.follow
    .delete({ where: { followerId_targetId: { followerId: Number(followerId), targetId: Number(targetId) } } })
    .catch(() => null);

  return NextResponse.json({ message: "آنفالو شد" });
}
