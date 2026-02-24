// src/app/api/vendor/stats/route.ts
// GET: Statistiques vendeuse (ventes jour/semaine, top plats)

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, requireAuth } from '@/lib/api';
import { startOfDay, startOfWeek, endOfDay } from 'date-fns';

export async function GET(_req: NextRequest) {
  const authResult = await requireAuth('VENDOR');
  if (!('user' in authResult)) return authResult;
  const session = authResult;

  if (!session.user.vendorId) {
    return apiError('Profil vendeuse introuvable', 400);
  }

  const vendorId = session.user.vendorId;
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Lundi

  // Commandes du jour
  const todayOrders = await prisma.order.findMany({
    where: {
      vendorId,
      createdAt: { gte: todayStart, lte: todayEnd },
      status: { not: 'CANCELLED' },
    },
    include: { items: true },
  });

  // Commandes de la semaine
  const weekOrders = await prisma.order.findMany({
    where: {
      vendorId,
      createdAt: { gte: weekStart },
      status: { not: 'CANCELLED' },
    },
    include: { items: true },
  });

  // Commandes en attente/en cours
  const pendingOrders = await prisma.order.count({
    where: {
      vendorId,
      status: { in: ['PENDING', 'ACCEPTED', 'PREPARING'] },
    },
  });

  // Top plats (par nombre de fois commandés)
  const topDishesRaw = await prisma.orderItem.groupBy({
    by: ['dishId'],
    where: { order: { vendorId } },
    _sum: { quantity: true, total: true },
    _count: { dishId: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 5,
  });

  const topDishes = await Promise.all(
    topDishesRaw.map(async (item) => {
      const dish = await prisma.dish.findUnique({
        where: { id: item.dishId },
        select: { id: true, title: true, price: true },
      });
      return {
        dish,
        totalSold: item._sum.quantity ?? 0,
        totalRevenue: item._sum.total ?? 0,
      };
    })
  );

  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const weekRevenue = weekOrders.reduce((sum, o) => sum + o.total, 0);

  return apiSuccess({
    today: {
      orders: todayOrders.length,
      revenue: todayRevenue,
    },
    week: {
      orders: weekOrders.length,
      revenue: weekRevenue,
    },
    pendingOrders,
    topDishes,
  });
}
