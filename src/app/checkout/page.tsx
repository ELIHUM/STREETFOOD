// src/app/checkout/page.tsx
// Page de commande / checkout

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { MapPin, Clock, CreditCard, Truck, Package } from 'lucide-react';
import { useCartStore } from '@/store/cart';
import { Button, Input } from '@/components/ui';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { items, vendorId, getSubtotal, clearCart } = useCartStore();

  const [deliveryMode, setDeliveryMode] = useState<'DELIVERY' | 'PICKUP'>('DELIVERY');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'STRIPE_TEST'>('CASH_ON_DELIVERY');
  const [loading, setLoading] = useState(false);

  const subtotal = getSubtotal();
  const deliveryFee = deliveryMode === 'DELIVERY' ? 3.0 : 0;
  const total = subtotal + deliveryFee;

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-4">Connectez-vous pour passer une commande.</p>
        <Link href="/auth/login?callbackUrl=/checkout">
          <Button>Se connecter</Button>
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    router.replace('/cart');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (deliveryMode === 'DELIVERY' && !address.trim()) {
      toast.error('Veuillez saisir votre adresse de livraison');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId,
          deliveryMode,
          deliveryAddress: deliveryMode === 'DELIVERY' ? address : undefined,
          instructions: instructions || undefined,
          paymentMethod,
          items: items.map((i) => ({ dishId: i.dishId, quantity: i.quantity })),
        }),
      });

      const json = await res.json();

      if (json.success) {
        clearCart();
        toast.success('Commande passée avec succès ! 🎉');
        router.push(`/orders?newOrder=${json.data.order.id}`);
      } else {
        toast.error(json.error ?? 'Erreur lors de la commande');
      }
    } catch (err) {
      toast.error('Erreur réseau. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Finaliser la commande</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mode de livraison */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Mode de récupération</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { mode: 'DELIVERY', icon: <Truck size={20} />, label: 'Livraison', sub: '+3,00€' },
              { mode: 'PICKUP', icon: <Package size={20} />, label: 'Retrait', sub: 'Gratuit' },
            ].map(({ mode, icon, label, sub }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDeliveryMode(mode as any)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
                  ${deliveryMode === mode ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-gray-200 text-gray-500 hover:border-orange-300'}`}
              >
                {icon}
                <div>
                  <div className="font-semibold text-sm">{label}</div>
                  <div className="text-xs opacity-70">{sub}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Adresse si livraison */}
        {deliveryMode === 'DELIVERY' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <MapPin size={18} className="text-orange-500" /> Adresse de livraison
            </h3>
            <Input
              label="Adresse complète"
              placeholder="12 Rue de la Paix, 75001 Paris"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
        )}

        {/* Instructions */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Instructions spéciales (optionnel)</h3>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Allergies, préférences, code d'entrée..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>

        {/* Paiement */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <CreditCard size={18} className="text-orange-500" /> Mode de paiement
          </h3>
          <div className="space-y-2">
            {[
              { value: 'CASH_ON_DELIVERY', label: '💵 Paiement à la livraison', sub: 'Espèces ou CB à la remise' },
              { value: 'STRIPE_TEST', label: '💳 Carte bancaire (test)', sub: 'Paiement simulé — mode démo' },
            ].map(({ value, label, sub }) => (
              <button
                key={value}
                type="button"
                onClick={() => setPaymentMethod(value as any)}
                className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-all
                  ${paymentMethod === value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-200'}`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center
                  ${paymentMethod === value ? 'border-orange-500' : 'border-gray-300'}`}>
                  {paymentMethod === value && <div className="w-2 h-2 rounded-full bg-orange-500" />}
                </div>
                <div>
                  <div className="font-medium text-sm text-gray-800">{label}</div>
                  <div className="text-xs text-gray-400">{sub}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Récapitulatif */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-2">
          <h3 className="font-semibold text-gray-900 mb-2">Récapitulatif</h3>
          {items.map((item) => (
            <div key={item.dishId} className="flex justify-between text-sm text-gray-600">
              <span>{item.dishTitle} × {item.quantity}</span>
              <span>{(item.price * item.quantity).toFixed(2)}€</span>
            </div>
          ))}
          <div className="border-t border-gray-100 pt-2 flex justify-between text-sm text-gray-600">
            <span>Livraison</span>
            <span>{deliveryFee > 0 ? `${deliveryFee.toFixed(2)}€` : 'Gratuit'}</span>
          </div>
          <div className="flex justify-between font-bold text-base text-gray-900">
            <span>Total</span>
            <span className="text-orange-500">{total.toFixed(2)}€</span>
          </div>
        </div>

        <Button type="submit" fullWidth size="lg" loading={loading}>
          {loading ? 'Envoi en cours...' : `Confirmer la commande · ${total.toFixed(2)}€`}
        </Button>
      </form>
    </div>
  );
}
