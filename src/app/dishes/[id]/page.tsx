// src/app/dishes/[id]/page.tsx
// Page détail d'un plat

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Clock, ShoppingCart, ChevronLeft, Star, CheckCircle } from 'lucide-react';
import { Button, Badge, StarRating, OrderStatusBadge } from '@/components/ui';
import { useCartStore } from '@/store/cart';
import toast from 'react-hot-toast';

export default function DishDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [dish, setDish] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activePhoto, setActivePhoto] = useState(0);
  const { addItem, clearCart, vendorId, items } = useCartStore();

  useEffect(() => {
    fetch(`/api/dishes/${id}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setDish(json.data.dish);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!dish) return;

    if (vendorId && vendorId !== dish.vendor.id && items.length > 0) {
      if (!confirm(`Votre panier contient des plats de "${items[0].vendorName}". Voulez-vous le vider ?`)) return;
      clearCart();
    }

    const primaryPhoto = dish.photos[0];
    for (let i = 0; i < quantity; i++) {
      addItem({
        dishId: dish.id,
        dishTitle: dish.title,
        dishImage: primaryPhoto?.url ?? null,
        vendorId: dish.vendor.id,
        vendorName: dish.vendor.shopName,
        price: dish.price,
        quantity: 1,
      });
    }

    toast.success(`${quantity}x ${dish.title} ajouté au panier !`, { icon: '🛒' });
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 animate-pulse">
        <div className="h-64 bg-gray-200 rounded-2xl mb-4" />
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-3" />
        <div className="h-4 bg-gray-200 rounded mb-2" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Plat introuvable.</p>
        <Link href="/dishes" className="text-orange-500 mt-2 inline-block">Retour aux plats</Link>
      </div>
    );
  }

  const ALLERGEN_LABELS: Record<string, string> = {
    gluten: '🌾 Gluten', lactose: '🥛 Lactose', arachides: '🥜 Arachides',
    poisson: '🐟 Poisson', crustacés: '🦐 Crustacés', oeufs: '🥚 Œufs', soja: '🫘 Soja',
  };

  return (
    <div className="max-w-2xl mx-auto pb-32">
      {/* Header avec retour */}
      <div className="px-4 pt-4 mb-2">
        <Link href="/dishes" className="inline-flex items-center gap-1 text-gray-500 hover:text-orange-500 text-sm">
          <ChevronLeft size={18} />
          Retour
        </Link>
      </div>

      {/* Photos */}
      <div className="relative">
        <div className="h-64 sm:h-80 bg-gray-100 relative overflow-hidden">
          {dish.photos.length > 0 ? (
            <Image
              src={dish.photos[activePhoto]?.url}
              alt={dish.title}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">🍽️</div>
          )}

          {dish.isSoldOut && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="danger" className="text-base px-4 py-2">Épuisé aujourd'hui</Badge>
            </div>
          )}
        </div>

        {/* Miniatures */}
        {dish.photos.length > 1 && (
          <div className="flex gap-2 px-4 mt-3">
            {dish.photos.map((p: any, i: number) => (
              <button
                key={i}
                onClick={() => setActivePhoto(i)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all
                  ${activePhoto === i ? 'border-orange-500' : 'border-gray-200'}`}
              >
                <Image src={p.url} alt="" width={56} height={56} className="object-cover w-full h-full" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Infos principales */}
      <div className="px-4 py-5 space-y-4">
        <div>
          <div className="flex flex-wrap gap-2 mb-2">
            <Badge variant="orange">{dish.cuisineType}</Badge>
            {dish.isVegan && <Badge variant="success">🌱 Vegan</Badge>}
            {dish.isVegetarian && !dish.isVegan && <Badge variant="success">🥗 Végétarien</Badge>}
            {dish.isHalal && <Badge variant="info">☪️ Halal</Badge>}
          </div>

          <h1 className="text-2xl font-bold text-gray-900">{dish.title}</h1>

          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock size={14} />
              {dish.preparationTime} min
            </span>
            {dish.avgRating > 0 && (
              <span className="flex items-center gap-1">
                <StarRating rating={dish.avgRating} size={14} />
                <span>{dish.avgRating.toFixed(1)} ({dish.totalReviews} avis)</span>
              </span>
            )}
          </div>
        </div>

        {dish.description && (
          <p className="text-gray-600 leading-relaxed">{dish.description}</p>
        )}

        {/* Allergènes */}
        {dish.allergens.length > 0 && (
          <div className="bg-amber-50 rounded-xl p-3 border border-amber-200">
            <p className="text-xs font-semibold text-amber-800 mb-1.5">⚠️ Allergènes</p>
            <div className="flex flex-wrap gap-1">
              {dish.allergens.map((a: string) => (
                <Badge key={a} variant="warning">{ALLERGEN_LABELS[a] ?? a}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Vendeur */}
        <Link href={`/vendors/${dish.vendor.id}`} className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors">
          {dish.vendor.avatarImage ? (
            <Image src={dish.vendor.avatarImage} alt={dish.vendor.shopName} width={44} height={44} className="w-11 h-11 rounded-full object-cover" />
          ) : (
            <div className="w-11 h-11 rounded-full bg-orange-200 flex items-center justify-center text-xl">👩‍🍳</div>
          )}
          <div className="flex-1">
            <p className="font-semibold text-gray-900">{dish.vendor.shopName}</p>
            <p className="text-sm text-gray-500">{dish.vendor.city} · {dish.vendor.avgRating?.toFixed(1)} ⭐</p>
          </div>
          <ChevronLeft size={16} className="text-gray-400 rotate-180" />
        </Link>

        {/* Avis */}
        {dish.reviews.length > 0 && (
          <div>
            <h3 className="font-bold text-gray-900 mb-3">Avis clients</h3>
            <div className="space-y-3">
              {dish.reviews.map((review: any) => (
                <div key={review.id} className="bg-white rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-gray-900">{review.user.name ?? 'Client'}</span>
                    <StarRating rating={review.rating} size={12} />
                  </div>
                  {review.comment && <p className="text-sm text-gray-500">{review.comment}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Barre d'action fixe en bas */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4 flex items-center gap-3 max-w-2xl mx-auto safe-pb">
        <div className="text-2xl font-bold text-gray-900">{dish.price.toFixed(2)}€</div>

        {/* Sélecteur quantité */}
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-2">
          <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-orange-500 text-lg font-bold">−</button>
          <span className="w-6 text-center font-bold text-gray-900">{quantity}</span>
          <button onClick={() => setQuantity(Math.min(10, quantity + 1))} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-orange-500 text-lg font-bold">+</button>
        </div>

        <Button
          fullWidth
          onClick={handleAddToCart}
          disabled={dish.isSoldOut}
          icon={<ShoppingCart size={18} />}
          size="lg"
        >
          {dish.isSoldOut ? 'Épuisé' : `Ajouter · ${(dish.price * quantity).toFixed(2)}€`}
        </Button>
      </div>
    </div>
  );
}
