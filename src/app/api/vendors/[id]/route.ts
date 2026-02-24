import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Missing vendor id" }, { status: 400 });
  }

  const vendor = await prisma.vendorProfile.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, createdAt: true } },
      dishes: {
        where: { isAvailable: true },
        orderBy: { avgRating: "desc" },
        include: {
          photos: { where: { isPrimary: true }, take: 1 },
        },
      },
    },
  });

  if (!vendor) {
    return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
  }

  return NextResponse.json(vendor);
}