// src/app/vendors/[id]/page.tsx
// Page profil d'une vendeuse avec ses plats

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Phone, Star, ChevronLeft, MessageCircle } from 'lucide-react';
import { Badge, StarRating, DishCardSkeleton } from '@/components/ui';
import DishCard from '@/components/DishCard';

export default function VendorPage() {
  const { id } = useParams<{ id: string }>();
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/vendors/${id}`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setVendor(json.data.vendor); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="h-48 bg-gray-200" />
        <div className="px-4 pt-16 space-y-3">
          <div className="h-7 bg-gray-200 rounded w-48" />
          <div className="h-4 bg-gray-200 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!vendor) {
    return <div className="text-center py-16 text-gray-500">Vendeuse introuvable.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto pb-12">
      {/* Cover photo */}
      <div className="relative h-48 sm:h-64 bg-gradient-to-r from-orange-100 to-amber-100">
        {vendor.coverImage && (
          <Image src={vendor.coverImage} alt={vendor.shopName} fill className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        <Link href="/vendors" className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow">
          <ChevronLeft size={20} className="text-gray-700" />
        </Link>

        {/* Avatar */}
        <div className="absolute -bottom-10 left-4">
          <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg overflow-hidden bg-orange-100">
            {vendor.avatarImage ? (
              <Image src={vendor.avatarImage} alt={vendor.shopName} width={80} height={80} className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl">👩‍🍳</div>
            )}
          </div>
        </div>
      </div>

      {/* Infos vendeuse */}
      <div className="px-4 pt-14 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{vendor.shopName}</h1>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
              <MapPin size={14} />
              {vendor.city}{vendor.neighborhood ? ` · ${vendor.neighborhood}` : ''}
            </div>
          </div>
          <div className="text-right">
            {vendor.avgRating > 0 && (
              <>
                <div className="flex items-center gap-1 justify-end">
                  <StarRating rating={vendor.avgRating} size={16} />
                  <span className="font-bold text-gray-900">{vendor.avgRating.toFixed(1)}</span>
                </div>
                <p className="text-xs text-gray-400">{vendor.totalReviews} avis</p>
              </>
            )}
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mt-3">
          {vendor.cuisineTypes.map((c: string) => <Badge key={c} variant="orange">{c}</Badge>)}
          {vendor.isVerified && <Badge variant="success">✓ Profil vérifié</Badge>}
        </div>

        {/* Bio */}
        {vendor.bio && (
          <p className="text-gray-600 text-sm mt-3 leading-relaxed">{vendor.bio}</p>
        )}

        {/* Contact */}
        {(vendor.phone || vendor.whatsapp) && (
          <div className="mt-4 flex gap-2">
            {vendor.phone && (
              <a href={`tel:${vendor.phone}`} className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors">
                <Phone size={16} /> Appeler
              </a>
            )}
            {vendor.whatsapp && (
              <a href={`https://wa.me/${vendor.whatsapp.replace(/\s+/g, '')}`} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-xl text-sm text-green-700 hover:bg-green-100 transition-colors">
                <MessageCircle size={16} /> WhatsApp
              </a>
            )}
          </div>
        )}
      </div>

      {/* Séparateur */}
      <div className="h-2 bg-gray-100 my-2" />

      {/* Plats */}
      <div className="px-4 py-4">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {vendor.dishes.length > 0
            ? `${vendor.dishes.length} plat${vendor.dishes.length > 1 ? 's' : ''} disponible${vendor.dishes.length > 1 ? 's' : ''}`
            : 'Plats'
          }
        </h2>

        {vendor.dishes.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-4xl mb-2">🍽️</div>
            <p>Aucun plat disponible pour le moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {vendor.dishes.map((dish: any) => (
              <DishCard
                key={dish.id}
                dish={{ ...dish, vendor: { id: vendor.id, shopName: vendor.shopName, city: vendor.city } }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
