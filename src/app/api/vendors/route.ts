// src/app/api/vendors/route.ts
// GET: Liste des vendeuses | POST: Créer/mettre à jour le profil vendeuse

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, requireAuth, validateBody, getPaginationMeta } from '@/lib/api';
import { vendorProfileSchema } from '@/lib/validations';
import { z } from 'zod';

const listVendorsSchema = z.object({
  city: z.string().optional(),
  cuisineType: z.string().optional(),
  q: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams);
  const parsed = listVendorsSchema.safeParse(params);
  if (!parsed.success) return apiError('Paramètres invalides', 422);
  const { city, cuisineType, q, page, limit } = parsed.data;

  const where: any = { isActive: true };
  if (city) where.city = { contains: city, mode: 'insensitive' };
  if (cuisineType) where.cuisineTypes = { has: cuisineType };
  if (q) {
    where.OR = [
      { shopName: { contains: q, mode: 'insensitive' } },
      { bio: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [vendors, total] = await Promise.all([
    prisma.vendorProfile.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { avgRating: 'desc' },
      include: {
        dishes: {
          where: { isAvailable: true },
          take: 3,
          orderBy: { avgRating: 'desc' },
          include: { photos: { where: { isPrimary: true }, take: 1 } },
        },
      },
    }),
    prisma.vendorProfile.count({ where }),
  ]);

  return apiSuccess({ vendors, pagination: getPaginationMeta(total, page, limit) });
}

export async function POST(req: NextRequest) {
  const authResult = await requireAuth('VENDOR');
  if (!('user' in authResult)) return authResult;
  const session = authResult;

  const result = await validateBody(req, vendorProfileSchema);
  if (!('data' in result)) return result;

  // Upsert : créer ou mettre à jour le profil
  const profile = await prisma.vendorProfile.upsert({
    where: { userId: session.user.id },
    create: { ...result.data, userId: session.user.id },
    update: result.data,
  });

  return apiSuccess({ profile }, 201);
}
