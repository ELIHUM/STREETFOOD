// src/app/api/orders/[id]/status/route.ts
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, requireAuth, validateBody } from '@/lib/api';
import { updateOrderStatusSchema } from '@/lib/validations';

type Params = { params: Promise<{ id: string }> };

const STATUS_MESSAGES: Record<string, string> = {
  ACCEPTED: 'Votre commande a été acceptée 🎉',
  PREPARING: 'Votre commande est en cours de préparation 👩‍🍳',
  READY: 'Votre commande est prête ! 🍽️',
  DELIVERED: 'Commande livrée/retirée. Bon appétit ! 😋',
  CANCELLED: 'Votre commande a été annulée.',
};

export async function PATCH(req: NextRequest, { params }: Params) {
  const authResult = await requireAuth('VENDOR');
  if (!('user' in authResult)) return authResult;
  const session = authResult;

  const result = await validateBody(req, updateOrderStatusSchema);
  if (!('data' in result)) return result;
  const { status, notes } = result.data;

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { vendor: { select: { userId: true } } },
  });

  if (!order) return apiError('Commande introuvable', 404);

  const isOwner = order.vendor.userId === session.user.id;
  const isAdmin = session.user.role === 'ADMIN';
  if (!isOwner && !isAdmin) return apiError('Non autorisé', 403);

  const updated = await prisma.order.update({ where: { id }, data: { status, notes } });

  const message = STATUS_MESSAGES[status];
  if (message) {
    await prisma.notification.create({
      data: {
        userId: order.userId,
        title: 'Mise à jour de commande',
        body: `Commande #${order.orderNumber} : ${message}`,
        type: 'ORDER_UPDATE',
        data: { orderId: order.id, status },
      },
    });
  }

  return apiSuccess({ order: updated });
}