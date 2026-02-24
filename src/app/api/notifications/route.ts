// src/app/api/notifications/route.ts
// GET: Notifications de l'utilisateur | PATCH: Marquer comme lu

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, requireAuth } from '@/lib/api';

export async function GET(_req: NextRequest) {
  const authResult = await requireAuth();
  if (!('user' in authResult)) return authResult;

  const notifications = await prisma.notification.findMany({
    where: { userId: authResult.user.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return apiSuccess({ notifications, unreadCount });
}

export async function PATCH(req: NextRequest) {
  const authResult = await requireAuth();
  if (!('user' in authResult)) return authResult;

  await prisma.notification.updateMany({
    where: { userId: authResult.user.id, isRead: false },
    data: { isRead: true },
  });

  return apiSuccess({ message: 'Notifications marquées comme lues' });
}
