// src/app/dishes/page.tsx
// Catalogue de tous les plats avec filtres

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import DishCard from '@/components/DishCard';
import { DishCardSkeleton, Button, Badge } from '@/components/ui';

const CUISINE_OPTIONS = ['Congo', "Côte d'Ivoire", 'Madagascar', 'Sénégal', 'Ghana', 'Maroc', 'Cameroun'];

export default function DishesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [dishes, setDishes] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') ?? '',
    city: searchParams.get('city') ?? '',
    cuisineType: searchParams.get('cuisineType') ?? '',
    minPrice: '',
    maxPrice: '',
    isVegetarian: false,
    isVegan: false,
    isHalal: false,
  });

  const fetchDishes = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.city) params.set('city', filters.city);
    if (filters.cuisineType) params.set('cuisineType', filters.cuisineType);
    if (filters.minPrice) params.set('minPrice', filters.minPrice);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    if (filters.isVegetarian) params.set('isVegetarian', 'true');
    if (filters.isVegan) params.set('isVegan', 'true');
    if (filters.isHalal) params.set('isHalal', 'true');
    params.set('page', String(page));
    params.set('limit', '12');

    try {
      const res = await fetch(`/api/dishes?${params}`);
      const json = await res.json();
      if (json.success) {
        setDishes(page === 1 ? json.data.dishes : (prev: any[]) => [...prev, ...json.data.dishes]);
        setTotal(json.data.pagination.total);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  const handleFilterChange = (key: string, value: any) => {
    setPage(1);
    setDishes([]);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const activeFiltersCount = [
    filters.cuisineType,
    filters.city,
    filters.minPrice,
    filters.maxPrice,
    filters.isVegetarian && 'veg',
    filters.isVegan && 'vegan',
    filters.isHalal && 'halal',
  ].filter(Boolean).length;

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tous les plats</h1>
          <p className="text-gray-500 text-sm">{total} plat{total > 1 ? 's' : ''} disponible{total > 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium hover:border-orange-300 transition-colors"
        >
          <SlidersHorizontal size={16} />
          Filtres
          {activeFiltersCount > 0 && (
            <span className="bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Recherche */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Rechercher un plat..."
          value={filters.q}
          onChange={(e) => handleFilterChange('q', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-300"
        />
      </div>

      {/* Filtres */}
      {showFilters && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 space-y-4">
          {/* Cuisine */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Type de cuisine</p>
            <div className="flex flex-wrap gap-2">
              {CUISINE_OPTIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => handleFilterChange('cuisineType', filters.cuisineType === c ? '' : c)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border
                    ${filters.cuisineType === c ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Prix */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Fourchette de prix (€)</p>
            <div className="flex gap-3">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-24 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
              <span className="self-center text-gray-400">—</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-24 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
            </div>
          </div>

          {/* Régimes */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Régimes alimentaires</p>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'isVegetarian', label: '🥗 Végétarien' },
                { key: 'isVegan', label: '🌱 Vegan' },
                { key: 'isHalal', label: '☪️ Halal' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => handleFilterChange(key, !(filters as any)[key])}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all
                    ${(filters as any)[key] ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-600 border-gray-200'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grille de plats */}
      <div className="dishes-grid">
        {loading && dishes.length === 0
          ? Array.from({ length: 8 }).map((_, i) => <DishCardSkeleton key={i} />)
          : dishes.map((dish) => <DishCard key={dish.id} dish={dish} />)
        }
      </div>

      {/* Charger plus */}
      {dishes.length < total && !loading && (
        <div className="text-center mt-8">
          <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
            Voir plus ({total - dishes.length} restants)
          </Button>
        </div>
      )}

      {!loading && dishes.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">🍽️</div>
          <p className="text-lg font-medium">Aucun plat trouvé</p>
          <p className="text-sm mt-1">Modifiez vos filtres pour voir plus de résultats</p>
        </div>
      )}
    </div>
  );
}
