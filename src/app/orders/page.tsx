// src/app/orders/page.tsx
// Historique et suivi des commandes client

'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { OrderStatusBadge, Card, Skeleton } from '@/components/ui';
import { ChevronRight, Package } from 'lucide-react';

export default function OrdersPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const newOrderId = searchParams.get('newOrder');

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;

    fetch('/api/orders')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setOrders(json.data.orders);
      })
      .finally(() => setLoading(false));
  }, [session]);

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 mb-4">Connectez-vous pour voir vos commandes.</p>
        <Link href="/auth/login" className="text-orange-500 font-medium">Se connecter →</Link>
      </div>
    );
  }

  const STATUS_STEPS = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERED'];

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Mes commandes</h1>
      <p className="text-gray-500 text-sm mb-6">{orders.length} commande{orders.length > 1 ? 's' : ''} au total</p>

      {/* Notification nouvelle commande */}
      {newOrderId && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <div className="text-2xl">🎉</div>
          <div>
            <p className="font-bold text-green-800">Commande confirmée !</p>
            <p className="text-sm text-green-600">Votre commande a été envoyée à la vendeuse. Elle sera traitée sous peu.</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100">
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <Package size={56} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Aucune commande pour l'instant</p>
          <p className="text-gray-400 text-sm mt-1">Vos commandes apparaîtront ici</p>
          <Link href="/dishes" className="mt-4 inline-block text-orange-500 font-medium text-sm">
            Commander maintenant →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isNew = order.id === newOrderId;
            const stepIndex = STATUS_STEPS.indexOf(order.status);
            const isCancelled = order.status === 'CANCELLED';

            return (
              <Card
                key={order.id}
                className={`border-2 transition-all ${isNew ? 'border-green-400' : 'border-gray-100'}`}
              >
                <div className="p-4">
                  {/* En-tête */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-gray-900 text-sm">#{order.orderNumber}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {format(new Date(order.createdAt), "d MMM yyyy 'à' HH:mm", { locale: fr })}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  {/* Vendeur + articles */}
                  <p className="text-sm text-gray-600 mb-1">
                    👩‍🍳 <span className="font-medium">{order.vendor?.shopName}</span>
                  </p>
                  <p className="text-xs text-gray-400 mb-3">
                    {order.items.map((i: any) => `${i.dish.title} ×${i.quantity}`).join(', ')}
                  </p>

                  {/* Barre de progression */}
                  {!isCancelled && (
                    <div className="mb-3">
                      <div className="flex items-center gap-1">
                        {STATUS_STEPS.map((step, i) => (
                          <div key={step} className="flex items-center gap-1 flex-1">
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-colors
                              ${i <= stepIndex ? 'bg-orange-500' : 'bg-gray-200'}`} />
                            {i < STATUS_STEPS.length - 1 && (
                              <div className={`flex-1 h-0.5 transition-colors
                                ${i < stepIndex ? 'bg-orange-500' : 'bg-gray-200'}`} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Total + mode */}
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-orange-500">{order.total.toFixed(2)}€</span>
                    <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full">
                      {order.deliveryMode === 'DELIVERY' ? '🚴 Livraison' : '🏠 Retrait'}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
