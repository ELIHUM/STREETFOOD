// src/app/auth/register/page.tsx
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { ChefHat, User } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') === 'VENDOR' ? 'VENDOR' : 'CLIENT';

  const [form, setForm] = useState({ name: '', email: '', password: '', role: defaultRole });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!json.success) {
        if (json.details?.fieldErrors) {
          const fieldErrors: Record<string, string> = {};
          Object.entries(json.details.fieldErrors).forEach(([k, v]) => {
            fieldErrors[k] = (v as string[])[0];
          });
          setErrors(fieldErrors);
        } else {
          toast.error(json.error ?? 'Erreur lors de l\'inscription');
        }
        return;
      }

      // Auto-connexion après inscription
      await signIn('credentials', {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      toast.success('Compte créé avec succès ! 🎉');
      router.push(form.role === 'VENDOR' ? '/vendor/dashboard' : '/');
    } catch (err) {
      toast.error('Erreur réseau. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-b from-orange-50 to-white py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-orange-500 text-white rounded-2xl mb-4 shadow-lg">
            <ChefHat size={28} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Créer un compte</h1>
          <p className="text-gray-500 text-sm mt-1">Rejoignez la communauté StreetFood</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          {/* Sélection du rôle */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            {[
              { value: 'CLIENT', label: 'Client', icon: '🛒', sub: 'Commander des plats' },
              { value: 'VENDOR', label: 'Vendeuse', icon: '👩‍🍳', sub: 'Vendre mes plats' },
            ].map(({ value, label, icon, sub }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: value }))}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-center transition-all
                  ${form.role === value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-200'}`}
              >
                <span className="text-2xl">{icon}</span>
                <span className={`text-sm font-semibold ${form.role === value ? 'text-orange-600' : 'text-gray-700'}`}>{label}</span>
                <span className="text-xs text-gray-400">{sub}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              label="Nom complet"
              type="text"
              placeholder="Marie Dupont"
              value={form.name}
              onChange={set('name')}
              error={errors.name}
              required
            />
            <Input
              label="Email"
              type="email"
              placeholder="vous@exemple.com"
              value={form.email}
              onChange={set('email')}
              error={errors.email}
              required
            />
            <Input
              label="Mot de passe"
              type="password"
              placeholder="Minimum 8 caractères"
              value={form.password}
              onChange={set('password')}
              error={errors.password}
              required
            />
            <p className="text-xs text-gray-400">
              Au moins 8 caractères, une majuscule et un chiffre.
            </p>

            <Button type="submit" fullWidth loading={loading} size="lg">
              Créer mon compte
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          Déjà un compte ?{' '}
          <Link href="/auth/login" className="text-orange-500 font-medium">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
