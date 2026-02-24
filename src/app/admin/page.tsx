// src/app/admin/page.tsx
// Tableau de bord administrateur

'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Users, ShoppingBag, ChefHat, TrendingUp, Shield } from 'lucide-react';
import { OrderStatusBadge, Button, Skeleton } from '@/components/ui';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const role = (session?.user as any)?.role;

  useEffect(() => {
    if (!session) return;
    if (role !== 'ADMIN') { router.replace('/'); return; }

    fetch('/api/admin')
      .then((r) => r.json())
      .then((json) => { if (json.success) setData(json.data); })
      .finally(() => setLoading(false));
  }, [session]);

  const moderate = async (action: string, targetId: string) => {
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, targetId }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success(`Action "${action}" effectuée`);
    } else {
      toast.error('Erreur de modération');
    }
  };

  if (!session || role !== 'ADMIN') return null;

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Shield size={28} className="text-purple-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Administration</h1>
          <p className="text-gray-500 text-sm">Tableau de bord global StreetFood Platform</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : data && (
        <>
          {/* Stats globales */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Utilisateurs', value: data.stats.totalUsers, icon: <Users size={20} />, color: 'bg-blue-50 text-blue-600' },
              { label: 'Vendeuses', value: data.stats.totalVendors, icon: <ChefHat size={20} />, color: 'bg-orange-50 text-orange-600' },
              { label: 'Plats', value: data.stats.totalDishes, icon: <ShoppingBag size={20} />, color: 'bg-green-50 text-green-600' },
              { label: 'CA total', value: `${data.stats.totalRevenue.toFixed(0)}€`, icon: <TrendingUp size={20} />, color: 'bg-purple-50 text-purple-600' },
            ].map(({ label, value, icon, color }) => (
              <div key={label} className={`${color} rounded-2xl p-4`}>
                <div className="mb-2 opacity-80">{icon}</div>
                <div className="text-2xl font-bold">{value}</div>
                <div className="text-xs opacity-70 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Commandes récentes */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h2 className="font-bold text-gray-900 mb-4">Commandes récentes</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 text-gray-500 font-medium">N°</th>
                    <th className="text-left py-2 text-gray-500 font-medium">Client</th>
                    <th className="text-left py-2 text-gray-500 font-medium">Vendeuse</th>
                    <th className="text-left py-2 text-gray-500 font-medium">Montant</th>
                    <th className="text-left py-2 text-gray-500 font-medium">Statut</th>
                    <th className="text-left py-2 text-gray-500 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.recentOrders.map((order: any) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="py-2 font-mono text-xs text-gray-500">{order.orderNumber}</td>
                      <td className="py-2">{order.user?.name ?? '—'}</td>
                      <td className="py-2">{order.vendor?.shopName ?? '—'}</td>
                      <td className="py-2 font-semibold text-orange-500">{order.total.toFixed(2)}€</td>
                      <td className="py-2"><OrderStatusBadge status={order.status} /></td>
                      <td className="py-2 text-xs text-gray-400">
                        {format(new Date(order.createdAt), 'dd/MM/yy HH:mm', { locale: fr })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Actions de modération rapides */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 mt-4">
            <h2 className="font-bold text-gray-900 mb-3">Outils de modération</h2>
            <p className="text-sm text-gray-500 mb-3">
              Pour modérer un contenu, utilisez les IDs Prisma disponibles dans la console ou la base de données.
              En production, cette section affichera la liste complète des entités.
            </p>
            <div className="flex flex-wrap gap-2">
              <div className="text-xs bg-gray-50 rounded-xl p-3 text-gray-500 border border-gray-200">
                📋 Actions disponibles via PATCH /api/admin :<br />
                • DISABLE_DISH (dishId)<br />
                • ENABLE_DISH (dishId)<br />
                • BLOCK_USER (userId)
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
