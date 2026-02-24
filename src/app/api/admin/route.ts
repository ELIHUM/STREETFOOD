// src/app/api/admin/route.ts
// GET: Tableau de bord admin | PATCH: Modération

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, requireAuth } from '@/lib/api';
import { z } from 'zod';

export async function GET(_req: NextRequest) {
  const authResult = await requireAuth('ADMIN');
  if (!('user' in authResult)) return authResult;

  const [totalUsers, totalVendors, totalDishes, totalOrders, recentOrders] = await Promise.all([
    prisma.user.count(),
    prisma.vendorProfile.count(),
    prisma.dish.count(),
    prisma.order.count(),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        vendor: { select: { shopName: true } },
      },
    }),
  ]);

  const revenue = await prisma.order.aggregate({
    _sum: { total: true },
    where: { status: 'DELIVERED' },
  });

  return apiSuccess({
    stats: {
      totalUsers,
      totalVendors,
      totalDishes,
      totalOrders,
      totalRevenue: revenue._sum.total ?? 0,
    },
    recentOrders,
  });
}

const moderateSchema = z.object({
  action: z.enum(['DISABLE_DISH', 'ENABLE_DISH', 'BLOCK_USER', 'UNBLOCK_USER']),
  targetId: z.string().cuid(),
});

export async function PATCH(req: NextRequest) {
  const authResult = await requireAuth('ADMIN');
  if (!('user' in authResult)) return authResult;

  let body: any;
  try { body = await req.json(); } catch { return apiError('Corps invalide', 400); }

  const parsed = moderateSchema.safeParse(body);
  if (!parsed.success) return apiError('Données invalides', 422);

  const { action, targetId } = parsed.data;

  switch (action) {
    case 'DISABLE_DISH':
      await prisma.dish.update({ where: { id: targetId }, data: { isAvailable: false } });
      break;
    case 'ENABLE_DISH':
      await prisma.dish.update({ where: { id: targetId }, data: { isAvailable: true } });
      break;
    case 'BLOCK_USER': {
      // En prod: ajouter champ isBlocked sur User
      // Ici on simule en supprimant ses sessions
      await prisma.session.deleteMany({ where: { userId: targetId } });
      break;
    }
    case 'UNBLOCK_USER':
      // Réactivation compte
      break;
  }

  return apiSuccess({ message: `Action "${action}" effectuée`, targetId });
}
