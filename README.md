# 🍽️ StreetFood Platform

> Marketplace de plats faits maison — cuisineuses amatrices × clients locaux

Application web mobile-first (PWA) permettant à des cuisineuses de publier et vendre leurs plats, et à des clients de commander en ligne.

---

## 📋 Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Installation rapide](#installation-rapide)
- [Variables d'environnement](#variables-denvironnement)
- [Base de données](#base-de-données)
- [Lancer en développement](#lancer-en-développement)
- [Tests](#tests)
- [Structure du projet](#structure-du-projet)
- [API Reference](#api-reference)
- [Comptes de démo](#comptes-de-démo)

---

## ✅ Fonctionnalités

### 👤 Client
- Parcourir vendeuses et plats (grid responsive)
- Recherche par ville, cuisine, prix, régime alimentaire
- Panier persistant (localStorage + sync si connecté)
- Commande avec livraison ou retrait
- Paiement à la livraison ou Stripe (mode test mock)
- Suivi statut : Reçue → Acceptée → En préparation → Prête → Livrée
- Historique commandes + avis/notes

### 👩‍🍳 Vendeuse
- Inscription + profil boutique (bio, localisation, cuisines)
- CRUD plats (titre, description, photos, prix, allergènes)
- Gestion stock/dispo en temps réel (toggle on/off)
- Gestion commandes (accepter, changer statut, refuser)
- Statistiques : ventes du jour, semaine, top plats

### 🛡️ Admin
- Dashboard global (utilisateurs, vendeuses, plats, CA total)
- Modération : désactiver plat, bloquer compte via API
- Vue commandes récentes

---

## 🛠️ Stack technique

| Composant | Technologie |
|---|---|
| Framework | Next.js 14 (App Router) |
| Langage | TypeScript |
| Style | Tailwind CSS |
| ORM | Prisma |
| Base de données | PostgreSQL |
| Auth | NextAuth.js (Credentials + JWT session) |
| State global | Zustand (panier persistant) |
| Validation | Zod |
| Tests | Jest |
| Upload images | Stockage local /public/uploads (dev) |
| Notifications | In-app via table Notification |
| PWA | manifest.json + meta viewport |

---

## 🏗️ Architecture

```
src/
├── app/                    # Pages & API routes (Next.js App Router)
│   ├── api/               # Routes API REST
│   │   ├── auth/          # NextAuth + inscription
│   │   ├── dishes/        # CRUD plats + recherche
│   │   ├── vendors/       # Liste + profil vendeuses
│   │   ├── orders/        # Création + gestion commandes
│   │   ├── vendor/stats/  # Statistiques vendeuse
│   │   ├── admin/         # Dashboard + modération
│   │   ├── upload/        # Upload images
│   │   └── notifications/ # Notifications in-app
│   ├── page.tsx           # Accueil (hero + recherche + plats vedettes)
│   ├── dishes/            # Catalogue + détail plat
│   ├── vendors/           # Liste + détail vendeuse
│   ├── cart/              # Panier
│   ├── checkout/          # Commande
│   ├── orders/            # Historique suivi
│   ├── vendor/dashboard/  # Dashboard vendeuse
│   ├── admin/             # Administration
│   └── auth/              # Login, register
├── components/
│   ├── ui/index.tsx       # Button, Badge, Card, Modal, Skeleton, StarRating, Input, OrderStatusBadge
│   ├── Navbar.tsx         # Navigation sticky + mobile burger menu
│   └── DishCard.tsx       # Carte plat avec ajout panier intelligent
├── lib/
│   ├── auth.ts            # Config NextAuth (credentials + JWT callbacks)
│   ├── prisma.ts          # Singleton Prisma client
│   ├── validations.ts     # Schémas Zod (register, dish, order, review, search)
│   └── api.ts             # Helpers (apiSuccess, apiError, requireAuth, rateLimit, pagination)
├── store/
│   └── cart.ts            # Store Zustand avec persist middleware
└── __tests__/
    ├── validations.test.ts
    ├── cart.test.ts
    └── api.test.ts
```

---

## 🚀 Installation rapide

### Prérequis
- **Node.js ≥ 18**
- **PostgreSQL ≥ 14** (local ou Docker)
- **npm** (ou pnpm/yarn)

### 1. Cloner et installer

```bash
git clone <repo-url> streetfood-platform
cd streetfood-platform
npm install
```

### 2. Base de données PostgreSQL

**Option A — Docker (recommandé) :**
```bash
docker run -d \
  --name streetfood-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=streetfood_db \
  -p 5432:5432 \
  postgres:16-alpine
```

**Option B — PostgreSQL local :**
```bash
createdb streetfood_db
```

### 3. Variables d'environnement

```bash
cp .env.example .env.local
```

Éditez `.env.local` avec vos valeurs :
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/streetfood_db?schema=public"
NEXTAUTH_SECRET="generez-un-secret-avec-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

> Générez un secret : `openssl rand -base64 32`

### 4. Migrations et seed

```bash
# Créer les tables en base
npx prisma migrate dev --name init
# OU (plus rapide, sans fichier de migration)
npx prisma db push

# Injecter les données de test (3 vendeuses, 12 plats)
npm run db:seed
```

### 5. Lancer l'application

```bash
npm run dev
```

→ Ouvrez **http://localhost:3000** 🎉

---

## 🔑 Variables d'environnement

| Variable | Requis | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | URL PostgreSQL complète |
| `NEXTAUTH_SECRET` | ✅ | Clé secrète JWT (≥ 32 chars) |
| `NEXTAUTH_URL` | ✅ | URL publique (http://localhost:3000 en dev) |
| `STRIPE_SECRET_KEY` | ❌ | Clé Stripe test (`sk_test_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | ❌ | Clé publique Stripe |
| `CLOUDINARY_CLOUD_NAME` | ❌ | Stockage images prod |
| `AWS_ACCESS_KEY_ID` | ❌ | Alternative S3 |

---

## 🗄️ Base de données

### Commandes Prisma

```bash
npm run db:migrate      # Appliquer les migrations en dev
npm run db:seed         # Injecter les données de test
npm run db:reset        # Tout réinitialiser + re-seed
npm run db:studio       # Interface graphique Prisma Studio
npx prisma generate     # Régénérer le client après changement de schéma
```

### Schéma (résumé)

```
User (CLIENT | VENDOR | ADMIN)
  └── VendorProfile
        ├── Dish
        │     └── DishPhoto
        ├── Order
        │     └── OrderItem → Dish
        └── TimeSlot

User ──→ Order
      ──→ Review → Dish | Order
      ──→ Message (sender/receiver)
      ──→ Notification
```

---

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Mode watch (re-run au changement)
npm run test:watch

# Avec rapport de couverture
npm test -- --coverage
```

### Fichiers de tests

| Fichier | Cas testés |
|---|---|
| `validations.test.ts` | registerSchema, dishSchema, createOrderSchema, reviewSchema, searchSchema |
| `cart.test.ts` | Ajout, cumul quantité, suppression, calcul total, vendor-lock, vidage |
| `api.test.ts` | Pagination, generateOrderNumber, rateLimit |

**Total : ~22 cas de test**

---

## 📄 API Reference

### 🔐 Authentification
```
POST /api/auth/register     # Inscription (client ou vendeuse)
POST /api/auth/[...nextauth]  # Login / logout (NextAuth)
```

### 🍽️ Plats
```
GET  /api/dishes            # Liste + filtres (q, city, cuisineType, price, régimes, page, limit)
POST /api/dishes            # Créer un plat [VENDOR]
GET  /api/dishes/:id        # Détail plat + avis + vendeur
PATCH /api/dishes/:id       # Modifier plat ou disponibilité [VENDOR/ADMIN]
DELETE /api/dishes/:id      # Supprimer [VENDOR/ADMIN]
```

### 👩‍🍳 Vendeuses
```
GET  /api/vendors           # Liste (filtres: city, cuisineType, q)
POST /api/vendors           # Créer/MAJ profil [VENDOR]
GET  /api/vendors/:id       # Profil complet + plats + créneaux
```

### 📦 Commandes
```
GET  /api/orders            # Historique (client: ses commandes, vendeur: ses commandes)
POST /api/orders            # Créer commande [CLIENT]
PATCH /api/orders/:id/status  # Changer statut [VENDOR/ADMIN]
```

### 📊 Statistiques vendeuse
```
GET /api/vendor/stats       # Ventes jour/semaine + top plats [VENDOR]
```

### 🛡️ Admin
```
GET   /api/admin            # Dashboard global [ADMIN]
PATCH /api/admin            # Modération (DISABLE_DISH, BLOCK_USER) [ADMIN]
```

### 🔔 Notifications
```
GET   /api/notifications    # Mes notifications + unreadCount
PATCH /api/notifications    # Marquer tout comme lu
```

### 📸 Upload
```
POST /api/upload            # Upload image (multipart/form-data, champ "file")
```

---

## 👥 Comptes de démo

Après `npm run db:seed` :

| Rôle | Email | Mot de passe |
|---|---|---|
| 🛡️ Admin | admin@streetfood.com | Admin1234! |
| 🛒 Client | client@streetfood.com | Client1234! |
| 👩‍🍳 Vendeuse (Congo/Paris) | celestine@streetfood.com | Vendor1234! |
| 👩‍🍳 Vendeuse (CI/Lyon) | adjoa@streetfood.com | Vendor1234! |
| 👩‍🍳 Vendeuse (Madagascar/Marseille) | nirina@streetfood.com | Vendor1234! |

---

## 💳 Paiement (mode mock)

En développement, le paiement Stripe est simulé :
- Choisissez **"Carte bancaire (test)"** au checkout
- Un ID fictif `pi_test_TIMESTAMP_mock` est généré
- La commande passe en statut `PAID` automatiquement

Pour activer le vrai Stripe : ajoutez `STRIPE_SECRET_KEY` dans `.env.local` et intégrez `stripe.paymentIntents.create()` dans `/api/orders/route.ts`.

---

## 🌍 Internationalisation (i18n)

Structure prête pour le multi-langue :
- Tous les textes UI sont en **français** par défaut
- Pour ajouter l'anglais : intégrez `next-intl` ou `next-i18next`
- Les valeurs de données (cuisineType, allergens) sont en français, facilement remplaçables via un dictionnaire de traduction

---

## 📱 PWA

L'app est installable comme application :
1. Ouvrir sur mobile Chrome/Safari
2. "Ajouter à l'écran d'accueil"
3. Interface standalone sans barre d'adresse

Le fichier `public/manifest.json` est configuré avec les couleurs StreetFood.

---

## 🔒 Sécurité

- **Rate limiting** en mémoire (simple, extensible avec Redis)
- **Validation Zod** sur toutes les entrées serveur
- **Contrôle d'accès par rôle** via middleware `requireAuth`
- **Hash bcrypt** des mots de passe (salt rounds: 12)
- **Sanitization** implicite via Prisma (parameterized queries)
- **Protection CSRF** via NextAuth

---

## 🚀 Déploiement

### Vercel (recommandé)

```bash
npm install -g vercel
vercel deploy
```

Variables à configurer dans le dashboard Vercel :
- `DATABASE_URL` (ex: Neon, Supabase, Railway)
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` (votre domaine)

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📝 Licence

MIT — Libre d'utilisation et de modification.
#   S T R E E T F O O D  
 