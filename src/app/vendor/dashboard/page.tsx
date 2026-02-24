// src/app/vendor/dashboard/page.tsx
// Tableau de bord vendeuse

'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { TrendingUp, Package, ChefHat, Plus, ToggleLeft, ToggleRight, Euro } from 'lucide-react';
import { Button, Badge, OrderStatusBadge, Skeleton } from '@/components/ui';
import toast from 'react-hot-toast';

export default function VendorDashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [dishes, setDishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const role = (session?.user as any)?.role;
  const vendorId = (session?.user as any)?.vendorId;

  useEffect(() => {
    if (!session) return;
    if (role !== 'VENDOR') { router.replace('/'); return; }

    Promise.all([
      fetch('/api/vendor/stats').then((r) => r.json()),
      fetch('/api/orders').then((r) => r.json()),
      fetch(`/api/vendors/${vendorId}`).then((r) => r.json()),
    ]).then(([statsJson, ordersJson, vendorJson]) => {
      if (statsJson.success) setStats(statsJson.data);
      if (ordersJson.success) setOrders(ordersJson.data.orders.slice(0, 10));
      if (vendorJson.success) setDishes(vendorJson.data.vendor.dishes);
    }).finally(() => setLoading(false));
  }, [session]);

  const toggleDishAvailability = async (dishId: string, current: boolean) => {
    const res = await fetch(`/api/dishes/${dishId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !current, isSoldOut: current ? false : false, quantityLeft: 0 }),
    });
    const json = await res.json();
    if (json.success) {
      setDishes((prev) => prev.map((d) => d.id === dishId ? { ...d, isAvailable: !current } : d));
      toast.success(!current ? 'Plat activé' : 'Plat désactivé');
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (json.success) {
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status } : o));
      toast.success('Statut mis à jour');
    }
  };

  if (!session || role !== 'VENDOR') return null;

  const NEXT_STATUS: Record<string, string> = {
    PENDING: 'ACCEPTED',
    ACCEPTED: 'PREPARING',
    PREPARING: 'READY',
    READY: 'DELIVERED',
  };

  const NEXT_LABEL: Record<string, string> = {
    PENDING: 'Accepter',
    ACCEPTED: 'Commencer',
    PREPARING: 'Marquer prête',
    READY: 'Livrer/Remettre',
  };

  return (
    <div className="max-w-screen-lg mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mon tableau de bord</h1>
          <p className="text-gray-500 text-sm">Gérez vos plats et commandes</p>
        </div>
        <Link href="/vendor/dishes/new">
          <Button size="sm" icon={<Plus size={16} />}>Nouveau plat</Button>
        </Link>
      </div>

      {/* Stats du jour */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Commandes aujourd'hui", value: stats.today.orders, icon: '📦', color: 'bg-blue-50 text-blue-600' },
            { label: "CA aujourd'hui", value: `${stats.today.revenue.toFixed(2)}€`, icon: '💰', color: 'bg-green-50 text-green-600' },
            { label: 'Cette semaine', value: stats.week.orders, icon: '📅', color: 'bg-purple-50 text-purple-600' },
            { label: 'En attente', value: stats.pendingOrders, icon: '⏳', color: 'bg-orange-50 text-orange-600' },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className={`${color} rounded-2xl p-4`}>
              <div className="text-2xl mb-1">{icon}</div>
              <div className="text-2xl font-bold">{value}</div>
              <div className="text-xs opacity-70 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        {/* Commandes récentes */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Package size={18} className="text-orange-500" /> Commandes récentes
          </h2>
          <div className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">Aucune commande pour l'instant</p>
            ) : orders.map((order) => (
              <div key={order.id} className="border border-gray-100 rounded-xl p-3">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <p className="font-semibold text-sm text-gray-900">#{order.orderNumber}</p>
                    <p className="text-xs text-gray-400">{order.user?.name}</p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-xs text-gray-500 mb-2">
                  {order.items.map((i: any) => `${i.dish.title} ×${i.quantity}`).join(', ')}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-orange-500">{order.total.toFixed(2)}€</span>
                  {NEXT_STATUS[order.status] && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                        className="text-red-500 border-red-300 hover:bg-red-50 text-xs px-2"
                      >
                        Refuser
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => updateOrderStatus(order.id, NEXT_STATUS[order.status])}
                        className="text-xs px-2"
                      >
                        {NEXT_LABEL[order.status]}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mes plats */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ChefHat size={18} className="text-orange-500" /> Mes plats
          </h2>
          <div className="space-y-2">
            {dishes.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-400 text-sm mb-2">Aucun plat créé</p>
                <Link href="/vendor/dishes/new">
                  <Button size="sm" icon={<Plus size={14} />}>Créer mon premier plat</Button>
                </Link>
              </div>
            ) : dishes.map((dish) => (
              <div key={dish.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">{dish.title}</p>
                  <p className="text-xs text-gray-400">{dish.price.toFixed(2)}€ · {dish.quantityLeft} restants</p>
                </div>
                <div className="flex items-center gap-2">
                  {dish.isSoldOut && <Badge variant="danger">Épuisé</Badge>}
                  <button
                    onClick={() => toggleDishAvailability(dish.id, dish.isAvailable)}
                    className={`transition-colors ${dish.isAvailable ? 'text-green-500' : 'text-gray-300'}`}
                  >
                    {dish.isAvailable ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                  </button>
                  <Link href={`/vendor/dishes/${dish.id}/edit`} className="text-xs text-gray-400 hover:text-orange-500">
                    Modifier
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {dishes.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <Link href="/vendor/dishes/new" className="text-sm text-orange-500 font-medium flex items-center gap-1">
                <Plus size={14} /> Ajouter un plat
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
