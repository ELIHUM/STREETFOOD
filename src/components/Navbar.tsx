// src/components/Navbar.tsx
'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useCartStore } from '@/store/cart';
import {
  ShoppingCart,
  ChefHat,
  LayoutDashboard,
  User,
  LogOut,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const { data: session } = useSession();
  const count = useCartStore((s) => s.getCount());

  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const role = (session?.user as any)?.role;
  const isVendor = role === 'VENDOR';
  const isAdmin = role === 'ADMIN';

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-screen-xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-orange-500">
          <ChefHat size={24} />
          <span className="hidden sm:inline">StreetFood</span>
        </Link>

        {/* Navigation desktop */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link href="/" className="hover:text-orange-500 transition-colors">
            Accueil
          </Link>
          <Link href="/vendors" className="hover:text-orange-500 transition-colors">
            Vendeuses
          </Link>
          <Link href="/dishes" className="hover:text-orange-500 transition-colors">
            Plats
          </Link>
        </div>

        {/* Actions droite */}
        <div className="flex items-center gap-2">
          {/* Panier */}
          <Link
            href="/cart"
            className="relative p-2 rounded-full hover:bg-orange-50 transition-colors text-gray-600 hover:text-orange-500"
          >
            <ShoppingCart size={22} />
            {mounted && count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Link>

          {session ? (
            <>
              {/* Notifications */}
              <Link
                href="/notifications"
                className="p-2 rounded-full hover:bg-orange-50 transition-colors text-gray-600 hover:text-orange-500"
              >
                <Bell size={22} />
              </Link>

              {/* Dashboard vendeur */}
              {isVendor && (
                <Link
                  href="/vendor/dashboard"
                  className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-50 text-orange-600 text-sm font-medium hover:bg-orange-100 transition-colors"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
              )}

              {/* Admin */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 text-purple-600 text-sm font-medium"
                >
                  Admin
                </Link>
              )}

              {/* Profil + déconnexion */}
              <div className="hidden md:flex items-center gap-2">
                <Link href="/orders" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                  <User size={20} />
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="p-2 rounded-full hover:bg-red-50 text-gray-500 hover:text-red-500 transition-colors"
                  type="button"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/auth/login"
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-orange-500"
              >
                Connexion
              </Link>
              <Link
                href="/auth/register"
                className="px-4 py-2 text-sm font-medium bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
              >
                S'inscrire
              </Link>
            </div>
          )}

          {/* Burger menu mobile */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-full hover:bg-gray-100 text-gray-600"
            type="button"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3 text-sm">
          <Link
            href="/"
            className="block py-2 font-medium text-gray-700"
            onClick={() => setMenuOpen(false)}
          >
            🏠 Accueil
          </Link>
          <Link
            href="/vendors"
            className="block py-2 font-medium text-gray-700"
            onClick={() => setMenuOpen(false)}
          >
            👩‍🍳 Vendeuses
          </Link>
          <Link
            href="/dishes"
            className="block py-2 font-medium text-gray-700"
            onClick={() => setMenuOpen(false)}
          >
            🍽️ Plats
          </Link>

          {session ? (
            <>
              <Link
                href="/orders"
                className="block py-2 font-medium text-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                📦 Mes commandes
              </Link>

              {isVendor && (
                <Link
                  href="/vendor/dashboard"
                  className="block py-2 font-medium text-orange-600"
                  onClick={() => setMenuOpen(false)}
                >
                  📊 Dashboard
                </Link>
              )}

              {isAdmin && (
                <Link
                  href="/admin"
                  className="block py-2 font-medium text-purple-600"
                  onClick={() => setMenuOpen(false)}
                >
                  🛡️ Admin
                </Link>
              )}

              <button
                onClick={() => {
                  signOut({ callbackUrl: '/' });
                  setMenuOpen(false);
                }}
                className="w-full text-left py-2 font-medium text-red-500"
                type="button"
              >
                🚪 Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="block py-2 font-medium text-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Connexion
              </Link>
              <Link
                href="/auth/register"
                className="block py-2 font-medium text-orange-500"
                onClick={() => setMenuOpen(false)}
              >
                S'inscrire
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}