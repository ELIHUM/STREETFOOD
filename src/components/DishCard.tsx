// src/components/DishCard.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Clock, Star, AlertCircle } from 'lucide-react';
import { Button, Badge, StarRating } from './ui';
import { useCartStore } from '@/store/cart';
import toast from 'react-hot-toast';

interface DishCardProps {
  dish: {
    id: string;
    title: string;
    description?: string | null;
    price: number;
    preparationTime: number;
    quantityLeft: number;
    isSoldOut: boolean;
    cuisineType: string;
    isVegetarian: boolean;
    isVegan: boolean;
    isHalal: boolean;
    avgRating?: number | null;
    totalReviews: number;
    photos: { url: string; alt?: string | null }[];
    vendor: {
      id: string;
      shopName: string;
      city: string;
    };
  };
}

export default function DishCard({ dish }: DishCardProps) {
  const { addItem, vendorId, clearCart, items } = useCartStore();
  const primaryPhoto = dish.photos[0];

  const handleAddToCart = () => {
    // Vérifier si panier d'un autre vendeur
    if (vendorId && vendorId !== dish.vendor.id && items.length > 0) {
      if (!confirm(`Votre panier contient des plats de "${items[0].vendorName}". Voulez-vous vider le panier et recommencer avec ce plat ?`)) {
        return;
      }
      clearCart();
    }

    addItem({
      dishId: dish.id,
      dishTitle: dish.title,
      dishImage: primaryPhoto?.url ?? null,
      vendorId: dish.vendor.id,
      vendorName: dish.vendor.shopName,
      price: dish.price,
      quantity: 1,
    });

    toast.success(`${dish.title} ajouté au panier !`, {
      icon: '🛒',
      style: { borderRadius: '12px', fontWeight: '500' },
    });
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all group">
      {/* Image */}
      <Link href={`/dishes/${dish.id}`}>
        <div className="relative h-48 bg-gray-100 overflow-hidden">
          {primaryPhoto ? (
            <Image
              src={primaryPhoto.url}
              alt={primaryPhoto.alt ?? dish.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, 400px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">🍽️</div>
          )}

          {/* Badges superposés */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            <Badge variant="orange">{dish.cuisineType}</Badge>
            {dish.isSoldOut && <Badge variant="danger">Épuisé</Badge>}
            {dish.isVegan && <Badge variant="success">Vegan</Badge>}
            {dish.isHalal && <Badge variant="info">Halal</Badge>}
          </div>
        </div>
      </Link>

      {/* Contenu */}
      <div className="p-4">
        <Link href={`/dishes/${dish.id}`}>
          <h3 className="font-bold text-gray-900 text-base leading-tight mb-1 hover:text-orange-500 transition-colors line-clamp-1">
            {dish.title}
          </h3>
        </Link>

        {dish.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{dish.description}</p>
        )}

        {/* Méta */}
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {dish.preparationTime} min
          </span>
          {dish.avgRating && dish.avgRating > 0 && (
            <span className="flex items-center gap-1">
              <Star size={12} className="text-amber-400 fill-amber-400" />
              {dish.avgRating.toFixed(1)}
              <span className="text-gray-400">({dish.totalReviews})</span>
            </span>
          )}
          {dish.quantityLeft > 0 && !dish.isSoldOut && (
            <span className="text-green-600 font-medium">{dish.quantityLeft} restant{dish.quantityLeft > 1 ? 's' : ''}</span>
          )}
        </div>

        {/* Vendeur */}
        <Link href={`/vendors/${dish.vendor.id}`} className="text-xs text-gray-400 hover:text-orange-500 mb-3 block">
          👩‍🍳 {dish.vendor.shopName} · {dish.vendor.city}
        </Link>

        {/* Prix + CTA */}
        <div className="flex items-center justify-between mt-2">
          <span className="text-xl font-bold text-gray-900">
            {dish.price.toFixed(2)}<span className="text-sm font-normal text-gray-500">€</span>
          </span>
          <Button
            size="sm"
            onClick={handleAddToCart}
            disabled={dish.isSoldOut}
            icon={<ShoppingCart size={14} />}
            variant={dish.isSoldOut ? 'ghost' : 'primary'}
          >
            {dish.isSoldOut ? 'Épuisé' : 'Ajouter'}
          </Button>
        </div>
      </div>
    </div>
  );
}
