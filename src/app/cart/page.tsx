// src/app/cart/page.tsx
// Page panier

'use client';

import { useCartStore } from '@/store/cart';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getSubtotal, getCount } = useCartStore();
  const subtotal = getSubtotal();
  const deliveryFee = items.length > 0 ? 3.0 : 0;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <ShoppingBag size={64} className="text-gray-200 mb-4" />
        <h1 className="text-xl font-bold text-gray-700 mb-2">Votre panier est vide</h1>
        <p className="text-gray-400 mb-6">Découvrez nos plats et ajoutez-en à votre panier</p>
        <Link href="/dishes">
          <Button icon={<ArrowRight size={18} />}>Explorer les plats</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 pb-32">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Mon panier</h1>
        <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-600">
          Vider
        </button>
      </div>

      {/* Infos vendeur */}
      {items[0] && (
        <div className="bg-orange-50 rounded-xl p-3 mb-4 flex items-center gap-2 text-sm text-orange-700">
          👩‍🍳 Commande chez <strong>{items[0].vendorName}</strong>
        </div>
      )}

      {/* Articles */}
      <div className="space-y-3 mb-6">
        {items.map((item) => (
          <div key={item.dishId} className="bg-white rounded-2xl border border-gray-100 p-3 flex items-center gap-3">
            {/* Photo */}
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
              {item.dishImage ? (
                <Image src={item.dishImage} alt={item.dishTitle} width={64} height={64} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
              )}
            </div>

            {/* Infos */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm line-clamp-1">{item.dishTitle}</p>
              <p className="text-orange-500 font-bold">{item.price.toFixed(2)}€</p>
            </div>

            {/* Quantité + Supprimer */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-1">
                <button
                  onClick={() => updateQuantity(item.dishId, item.quantity - 1)}
                  className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-orange-500"
                >
                  <Minus size={14} />
                </button>
                <span className="w-5 text-center text-sm font-bold">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.dishId, item.quantity + 1)}
                  className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-orange-500"
                >
                  <Plus size={14} />
                </button>
              </div>
              <button
                onClick={() => removeItem(item.dishId)}
                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Récapitulatif */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
        <h3 className="font-bold text-gray-900">Récapitulatif</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Sous-total ({getCount()} article{getCount() > 1 ? 's' : ''})</span>
            <span>{subtotal.toFixed(2)}€</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Frais de livraison</span>
            <span>{deliveryFee > 0 ? `${deliveryFee.toFixed(2)}€` : 'Gratuit'}</span>
          </div>
          <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-gray-900 text-base">
            <span>Total</span>
            <span className="text-orange-500">{total.toFixed(2)}€</span>
          </div>
        </div>
      </div>

      {/* Bouton commande fixe */}
      <div className="fixed bottom-0 left-0 right-0 px-4 py-4 bg-white border-t border-gray-100 max-w-lg mx-auto safe-pb">
        <Link href="/checkout" className="block">
          <Button fullWidth size="lg" icon={<ArrowRight size={18} />}>
            Commander · {total.toFixed(2)}€
          </Button>
        </Link>
      </div>
    </div>
  );
}
