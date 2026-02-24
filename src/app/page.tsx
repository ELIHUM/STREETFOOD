// src/app/page.tsx
// Page d'accueil - Hero + Recherche + Plats vedettes

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, ChefHat, Star, ArrowRight, Flame } from 'lucide-react';
import { Button, Input, DishCardSkeleton } from '@/components/ui';
import DishCard from '@/components/DishCard';

const CUISINE_TYPES = [
  { label: 'Tout', value: '' },
  { label: '🇨🇬 Congo', value: 'Congo' },
  { label: '🇨🇮 Côte d\'Ivoire', value: "Côte d'Ivoire" },
  { label: '🇲🇬 Madagascar', value: 'Madagascar' },
  { label: '🇸🇳 Sénégal', value: 'Sénégal' },
  { label: '🇬🇭 Ghana', value: 'Ghana' },
  { label: '🇲🇦 Maroc', value: 'Maroc' },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('');
  const [dishes, setDishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDishes();
  }, []);

  const fetchDishes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dishes?limit=8');
      const json = await res.json();
      if (json.success) setDishes(json.data.dishes);
    } catch (err) {
      console.error('Erreur chargement plats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (searchCity) params.set('city', searchCity);
    if (selectedCuisine) params.set('cuisineType', selectedCuisine);
    router.push(`/dishes?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* ==================== HERO ==================== */}
      <section className="hero-gradient px-4 pt-10 pb-12 sm:py-20">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
            <Flame size={14} />
            Cuisines authentiques d'Afrique & du monde
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
            La cuisine maison,{' '}
            <span className="text-orange-500">livrée chez vous</span>
          </h1>

          <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
            Découvrez des plats authentiques préparés par des cuisineuses passionnées de votre quartier.
          </p>

          {/* Barre de recherche */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-lg p-3 flex flex-col sm:flex-row gap-2 max-w-xl mx-auto">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Chercher un plat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border-0 outline-none text-gray-800 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-orange-200 transition-all"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Ville"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full sm:w-36 pl-10 pr-4 py-3 rounded-xl bg-gray-50 border-0 outline-none text-gray-800 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-orange-200 transition-all"
              />
            </div>
            <Button type="submit" size="md" className="whitespace-nowrap">
              Rechercher
            </Button>
          </form>
        </div>
      </section>

      {/* ==================== FILTRE CUISINES ==================== */}
      <section className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CUISINE_TYPES.map((cuisine) => (
            <button
              key={cuisine.value}
              onClick={() => {
                setSelectedCuisine(cuisine.value);
                const params = new URLSearchParams();
                if (cuisine.value) params.set('cuisineType', cuisine.value);
                router.push(`/dishes?${params.toString()}`);
              }}
              className={`
                flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all
                ${selectedCuisine === cuisine.value
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-200'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300 hover:text-orange-500'
                }
              `}
            >
              {cuisine.label}
            </button>
          ))}
        </div>
      </section>

      {/* ==================== PLATS VEDETTES ==================== */}
      <section className="max-w-screen-xl mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Plats populaires</h2>
            <p className="text-gray-500 text-sm">Les meilleures notes du moment</p>
          </div>
          <Link href="/dishes" className="flex items-center gap-1 text-orange-500 text-sm font-medium hover:gap-2 transition-all">
            Voir tout <ArrowRight size={16} />
          </Link>
        </div>

        <div className="dishes-grid">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <DishCardSkeleton key={i} />)
            : dishes.map((dish) => <DishCard key={dish.id} dish={dish} />)
          }
        </div>
      </section>

      {/* ==================== CTA VENDEUSES ==================== */}
      <section className="bg-gradient-to-r from-orange-500 to-amber-500 py-12 px-4 text-white text-center">
        <ChefHat size={48} className="mx-auto mb-4 opacity-90" />
        <h2 className="text-2xl sm:text-3xl font-bold mb-3">Vous cuisinez avec passion ?</h2>
        <p className="text-orange-100 mb-6 max-w-md mx-auto">
          Rejoignez notre communauté de cuisineuses et transformez votre passion en revenu.
        </p>
        <Link href="/auth/register?role=VENDOR">
          <Button variant="secondary" size="lg">
            Devenir vendeuse gratuitement
          </Button>
        </Link>
      </section>

      {/* ==================== STATS ==================== */}
      <section className="max-w-screen-xl mx-auto px-4 py-10 grid grid-cols-3 gap-4 text-center">
        {[
          { value: '50+', label: 'Vendeuses actives' },
          { value: '200+', label: 'Plats disponibles' },
          { value: '4.8★', label: 'Note moyenne' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="text-2xl sm:text-3xl font-extrabold text-orange-500">{stat.value}</div>
            <div className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
