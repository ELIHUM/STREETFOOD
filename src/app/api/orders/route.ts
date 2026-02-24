// src/app/api/orders/route.ts
// GET: Historique commandes | POST: Créer une commande

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, requireAuth, validateBody, generateOrderNumber } from '@/lib/api';
import { createOrderSchema } from '@/lib/validations';

export async function GET(req: NextRequest) {
  const authResult = await requireAuth();
  if (!('user' in authResult)) return authResult;
  const session = authResult;

  const isVendor = session.user.role === 'VENDOR';
  const isAdmin = session.user.role === 'ADMIN';

  let where: any = {};

  if (isAdmin) {
    // Admin voit tout
  } else if (isVendor && session.user.vendorId) {
    where.vendorId = session.user.vendorId;
  } else {
    where.userId = session.user.id;
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          dish: {
            select: {
              id: true,
              title: true,
              photos: { where: { isPrimary: true }, take: 1 },
            },
          },
        },
      },
      vendor: { select: { shopName: true, avatarImage: true } },
      user: { select: { name: true, email: true } },
    },
  });

  return apiSuccess({ orders });
}

export async function POST(req: NextRequest) {
  const authResult = await requireAuth('CLIENT');
  if (!('user' in authResult)) return authResult;
  const session = authResult;

  const result = await validateBody(req, createOrderSchema);
  if (!('data' in result)) return result;
  const { vendorId, items, deliveryMode, deliveryAddress, pickupTime, instructions, paymentMethod } = result.data;

  // Vérifier que tous les plats existent et appartiennent au même vendeur
  const dishes = await prisma.dish.findMany({
    where: {
      id: { in: items.map((i) => i.dishId) },
      vendorId,
      isAvailable: true,
      isSoldOut: false,
    },
  });

  if (dishes.length !== items.length) {
    return apiError('Un ou plusieurs plats sont indisponibles', 400);
  }

  // Calculer les totaux
  const dishMap = new Map(dishes.map((d) => [d.id, d]));
  let subtotal = 0;
  const orderItems = items.map((item) => {
    const dish = dishMap.get(item.dishId)!;
    const total = dish.price * item.quantity;
    subtotal += total;
    return { dishId: item.dishId, quantity: item.quantity, unitPrice: dish.price, total };
  });

  const deliveryFee = deliveryMode === 'DELIVERY' ? 3.0 : 0;
  const total = subtotal + deliveryFee;

  // Simuler le paiement Stripe en mode test
  let stripePaymentId: string | undefined;
  if (paymentMethod === 'STRIPE_TEST') {
    // MOCK: En production, intégrer Stripe ici
    stripePaymentId = `pi_test_${Date.now()}_mock`;
  }

  const orderNumber = await generateOrderNumber();

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: session.user.id,
      vendorId,
      deliveryMode,
      deliveryAddress,
      pickupTime: pickupTime ? new Date(pickupTime) : undefined,
      instructions,
      subtotal,
      deliveryFee,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'STRIPE_TEST' ? 'PAID' : 'PENDING',
      stripePaymentId,
      items: { create: orderItems },
    },
    include: {
      items: { include: { dish: { select: { title: true } } } },
      vendor: { select: { shopName: true } },
    },
  });

  // Notification in-app pour la vendeuse
  const vendor = await prisma.vendorProfile.findUnique({
    where: { id: vendorId },
    select: { userId: true },
  });

  if (vendor) {
    await prisma.notification.create({
      data: {
        userId: vendor.userId,
        title: 'Nouvelle commande !',
        body: `Commande #${orderNumber} reçue (${total.toFixed(2)}€)`,
        type: 'NEW_ORDER',
        data: { orderId: order.id, orderNumber },
      },
    });
  }

  // Notification pour le client
  await prisma.notification.create({
    data: {
      userId: session.user.id,
      title: 'Commande confirmée',
      body: `Votre commande #${orderNumber} a été envoyée à ${order.vendor.shopName}`,
      type: 'ORDER_UPDATE',
      data: { orderId: order.id, orderNumber },
    },
  });

  return apiSuccess({ order }, 201);
}
