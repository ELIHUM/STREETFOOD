import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Missing dish id" }, { status: 400 });
  }

  const dish = await prisma.dish.findUnique({
    where: { id },
    include: {
      photos: { orderBy: { order: "asc" } },
      vendor: {
        select: {
          id: true,
          shopName: true,
          bio: true,
          city: true,
          neighborhood: true,
          phone: true,
          whatsapp: true,
          avgRating: true,
          totalReviews: true,
          cuisineTypes: true,
          avatarImage: true,
        },
      },
      reviews: {
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!dish) {
    return NextResponse.json({ error: "Dish not found" }, { status: 404 });
  }

  return NextResponse.json(dish);
}