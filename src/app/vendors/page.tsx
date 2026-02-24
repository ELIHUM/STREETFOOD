// src/app/vendors/page.tsx
// Liste des vendeuses

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Star, ChevronRight } from 'lucide-react';
import { Card, Skeleton, Badge } from '@/components/ui';

export default function VendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    fetch(`/api/vendors?${params}`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setVendors(json.data.vendors); })
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Nos vendeuses</h1>
        <p className="text-gray-500 text-sm">Découvrez les cuisineuses passionnées près de chez vous</p>
      </div>

      <input
        type="text"
        placeholder="Rechercher une vendeuse ou une cuisine..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-300 mb-6"
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((vendor) => (
            <Link key={vendor.id} href={`/vendors/${vendor.id}`}>
              <Card hoverable className="h-full">
                {/* Cover */}
                <div className="relative h-32 bg-gradient-to-r from-orange-100 to-amber-100">
                  {vendor.coverImage && (
                    <Image src={vendor.coverImage} alt={vendor.shopName} fill className="object-cover" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                  {/* Avatar */}
                  <div className="absolute -bottom-6 left-4">
                    <div className="w-12 h-12 rounded-2xl border-2 border-white overflow-hidden bg-orange-100 shadow-md">
                      {vendor.avatarImage ? (
                        <Image src={vendor.avatarImage} alt={vendor.shopName} width={48} height={48} className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl">👩‍🍳</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 pt-8 pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-gray-900">{vendor.shopName}</h3>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                        <MapPin size={12} />
                        {vendor.city}{vendor.neighborhood ? ` · ${vendor.neighborhood}` : ''}
                      </div>
                    </div>
                    {vendor.avgRating > 0 && (
                      <div className="flex items-center gap-1 text-sm font-bold text-amber-500">
                        <Star size={14} className="fill-amber-400" />
                        {vendor.avgRating?.toFixed(1)}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {vendor.cuisineTypes.slice(0, 2).map((c: string) => (
                      <Badge key={c} variant="orange" className="text-xs">{c}</Badge>
                    ))}
                    {vendor.isVerified && <Badge variant="success" className="text-xs">✓ Vérifié</Badge>}
                  </div>

                  <p className="text-xs text-gray-400 mt-2 line-clamp-2">{vendor.bio}</p>

                  <div className="mt-3 text-xs text-orange-500 font-medium flex items-center gap-1">
                    {vendor.dishes?.length ?? 0} plat{(vendor.dishes?.length ?? 0) > 1 ? 's' : ''} disponible{(vendor.dishes?.length ?? 0) > 1 ? 's' : ''}
                    <ChevronRight size={14} />
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {!loading && vendors.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">👩‍🍳</div>
          <p className="font-medium">Aucune vendeuse trouvée</p>
        </div>
      )}
    </div>
  );
}
