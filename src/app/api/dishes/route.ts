// src/app/api/dishes/route.ts
// GET: Lister les plats avec filtres | POST: Créer un plat (vendeuse)

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, requireAuth, validateBody, validateQuery, getPaginationMeta } from '@/lib/api';
import { dishSchema, searchSchema } from '@/lib/validations';

// ==================== GET - Liste des plats ====================

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams);
  const validation = validateQuery(params, searchSchema);
  if (!('data' in validation)) return validation;

  const {
    q, city, neighborhood, cuisineType,
    minPrice, maxPrice, isVegetarian, isVegan, isHalal,
    page, limit,
  } = validation.data;

  // Construction des filtres dynamiques
  const where: any = {
    isAvailable: true,
    isSoldOut: false,
    vendor: { isActive: true },
  };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (cuisineType) where.cuisineType = { contains: cuisineType, mode: 'insensitive' };
  if (minPrice !== undefined) where.price = { ...where.price, gte: minPrice };
  if (maxPrice !== undefined) where.price = { ...where.price, lte: maxPrice };
  if (isVegetarian) where.isVegetarian = true;
  if (isVegan) where.isVegan = true;
  if (isHalal) where.isHalal = true;

  if (city) where.vendor = { ...where.vendor, city: { contains: city, mode: 'insensitive' } };
  if (neighborhood) {
    where.vendor = {
      ...where.vendor,
      neighborhood: { contains: neighborhood, mode: 'insensitive' },
    };
  }

  const [dishes, total] = await Promise.all([
    prisma.dish.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { avgRating: 'desc' },
      include: {
        photos: { where: { isPrimary: true }, take: 1 },
        vendor: {
          select: {
            id: true,
            shopName: true,
            city: true,
            neighborhood: true,
            avgRating: true,
          },
        },
      },
    }),
    prisma.dish.count({ where }),
  ]);

  return apiSuccess({ dishes, pagination: getPaginationMeta(total, page, limit) });
}

// ==================== POST - Créer un plat ====================

export async function POST(req: NextRequest) {
  const authResult = await requireAuth('VENDOR');
  if (!('user' in authResult)) return authResult;
  const session = authResult;

  if (!session.user.vendorId) {
    return apiError('Profil vendeuse requis. Créez votre boutique d\'abord.', 400);
  }

  const result = await validateBody(req, dishSchema);
  if (!('data' in result)) return result;

  const dish = await prisma.dish.create({
    data: {
      ...result.data,
      vendorId: session.user.vendorId,
    },
    include: { photos: true },
  });

  return apiSuccess({ dish }, 201);
}
