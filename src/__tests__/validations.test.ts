// src/__tests__/validations.test.ts
// Tests unitaires des schémas de validation Zod

import {
  registerSchema,
  dishSchema,
  createOrderSchema,
  reviewSchema,
  searchSchema,
} from '../lib/validations';

// ==================== 1. registerSchema ====================

describe('registerSchema', () => {
  it('valide un utilisateur correct', () => {
    const result = registerSchema.safeParse({
      name: 'Marie Dupont',
      email: 'marie@example.com',
      password: 'MonMdp123!',
      role: 'CLIENT',
    });
    expect(result.success).toBe(true);
  });

  it('rejette un email invalide', () => {
    const result = registerSchema.safeParse({
      name: 'Test',
      email: 'pas-un-email',
      password: 'MonMdp123!',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toContain('email');
  });

  it('rejette un mot de passe trop court', () => {
    const result = registerSchema.safeParse({
      name: 'Test',
      email: 'test@example.com',
      password: '123',
    });
    expect(result.success).toBe(false);
  });

  it('rejette un mot de passe sans majuscule', () => {
    const result = registerSchema.safeParse({
      name: 'Test',
      email: 'test@example.com',
      password: 'monmdp123',
    });
    expect(result.success).toBe(false);
  });

  it('applique le rôle CLIENT par défaut', () => {
    const result = registerSchema.safeParse({
      name: 'Test',
      email: 'test@example.com',
      password: 'MonMdp123!',
    });
    expect(result.success).toBe(true);
    expect(result.data?.role).toBe('CLIENT');
  });
});

// ==================== 2. dishSchema ====================

describe('dishSchema', () => {
  const validDish = {
    title: 'Poulet Moambé',
    description: 'Plat traditionnel congolais',
    price: 12.50,
    preparationTime: 45,
    portions: 6,
    quantityLeft: 4,
    cuisineType: 'Congo',
    allergens: [],
    isVegetarian: false,
    isVegan: false,
    isHalal: true,
  };

  it('valide un plat complet', () => {
    const result = dishSchema.safeParse(validDish);
    expect(result.success).toBe(true);
  });

  it('rejette un prix négatif', () => {
    const result = dishSchema.safeParse({ ...validDish, price: -1 });
    expect(result.success).toBe(false);
  });

  it('rejette un titre vide', () => {
    const result = dishSchema.safeParse({ ...validDish, title: '' });
    expect(result.success).toBe(false);
  });

  it('initialise allergens à tableau vide si absent', () => {
    const result = dishSchema.safeParse({ ...validDish, allergens: undefined });
    expect(result.success).toBe(true);
    expect(result.data?.allergens).toEqual([]);
  });

  it('rejette un prix trop élevé', () => {
    const result = dishSchema.safeParse({ ...validDish, price: 250 });
    expect(result.success).toBe(false);
  });
});

// ==================== 3. createOrderSchema ====================

describe('createOrderSchema', () => {
  const validOrder = {
    vendorId: 'clq1234567890abcdefgh',
    deliveryMode: 'DELIVERY',
    deliveryAddress: '12 Rue de la Paix, 75001 Paris',
    paymentMethod: 'CASH_ON_DELIVERY',
    items: [{ dishId: 'clq1234567890abcdefgh', quantity: 2 }],
  };

  it('valide une commande en livraison', () => {
    const result = createOrderSchema.safeParse(validOrder);
    expect(result.success).toBe(true);
  });

  it('rejette livraison sans adresse', () => {
    const result = createOrderSchema.safeParse({
      ...validOrder,
      deliveryAddress: undefined,
    });
    expect(result.success).toBe(false);
  });

  it('valide retrait sans adresse', () => {
    const result = createOrderSchema.safeParse({
      ...validOrder,
      deliveryMode: 'PICKUP',
      deliveryAddress: undefined,
    });
    expect(result.success).toBe(true);
  });

  it('rejette panier vide', () => {
    const result = createOrderSchema.safeParse({
      ...validOrder,
      items: [],
    });
    expect(result.success).toBe(false);
  });

  it('rejette quantité zéro', () => {
    const result = createOrderSchema.safeParse({
      ...validOrder,
      items: [{ dishId: 'clq1234567890abcdefgh', quantity: 0 }],
    });
    expect(result.success).toBe(false);
  });
});

// ==================== 4. reviewSchema ====================

describe('reviewSchema', () => {
  it('valide un avis correct', () => {
    const result = reviewSchema.safeParse({
      rating: 5,
      comment: 'Excellent !',
      dishId: 'clq1234567890abcdefgh',
    });
    expect(result.success).toBe(true);
  });

  it('rejette une note hors plage', () => {
    const result = reviewSchema.safeParse({ rating: 6 });
    expect(result.success).toBe(false);
  });

  it('rejette une note 0', () => {
    const result = reviewSchema.safeParse({ rating: 0 });
    expect(result.success).toBe(false);
  });
});

// ==================== 5. searchSchema ====================

describe('searchSchema', () => {
  it('applique les valeurs par défaut', () => {
    const result = searchSchema.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data?.page).toBe(1);
    expect(result.data?.limit).toBe(12);
  });

  it('coerce les types string vers number', () => {
    const result = searchSchema.safeParse({ page: '2', limit: '20', minPrice: '5' });
    expect(result.success).toBe(true);
    expect(result.data?.page).toBe(2);
    expect(result.data?.limit).toBe(20);
    expect(result.data?.minPrice).toBe(5);
  });

  it('rejette limit > 50', () => {
    const result = searchSchema.safeParse({ limit: '100' });
    expect(result.success).toBe(false);
  });

  it('accepte les filtres booléens comme strings', () => {
    const result = searchSchema.safeParse({ isVegetarian: 'true', isHalal: 'false' });
    expect(result.success).toBe(true);
    expect(result.data?.isVegetarian).toBe(true);
    expect(result.data?.isHalal).toBe(false);
  });
});
