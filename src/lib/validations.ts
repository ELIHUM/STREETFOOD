// src/lib/validations.ts
// Schémas de validation Zod pour toutes les entités

import { z } from 'zod';

// ==================== AUTH ====================

export const registerSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100),
  email: z.string().email('Email invalide'),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
  role: z.enum(['CLIENT', 'VENDOR']).default('CLIENT'),
});

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

// ==================== VENDOR ====================

export const vendorProfileSchema = z.object({
  shopName: z.string().min(2).max(100),
  bio: z.string().max(500).optional(),
  city: z.string().min(2).max(100),
  neighborhood: z.string().max(100).optional(),
  address: z.string().max(200).optional(),
  phone: z.string().max(20).optional(),
  whatsapp: z.string().max(20).optional(),
  cuisineTypes: z.array(z.string()).min(1, 'Choisissez au moins un type de cuisine'),
});

// ==================== DISH ====================

export const dishSchema = z.object({
  title: z.string().min(2).max(150),
  description: z.string().max(1000).optional(),
  price: z.number().min(0.5).max(200),
  preparationTime: z.number().int().min(5).max(300),
  portions: z.number().int().min(1).max(100),
  quantityLeft: z.number().int().min(0),
  cuisineType: z.string().min(1),
  allergens: z.array(z.string()).default([]),
  isVegetarian: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isHalal: z.boolean().default(false),
});

export const updateDishAvailabilitySchema = z.object({
  quantityLeft: z.number().int().min(0),
  isSoldOut: z.boolean(),
  isAvailable: z.boolean(),
});

// ==================== ORDER ====================

export const createOrderSchema = z.object({
  vendorId: z.string().cuid(),
  deliveryMode: z.enum(['DELIVERY', 'PICKUP']),
  deliveryAddress: z.string().max(300).optional(),
  pickupTime: z.string().datetime().optional(),
  instructions: z.string().max(500).optional(),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'STRIPE_TEST']).default('CASH_ON_DELIVERY'),
  items: z
    .array(
      z.object({
        dishId: z.string().cuid(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, 'Le panier ne peut pas être vide'),
}).refine(
  (data) => {
    if (data.deliveryMode === 'DELIVERY' && !data.deliveryAddress) {
      return false;
    }
    return true;
  },
  { message: "L'adresse de livraison est requise", path: ['deliveryAddress'] }
);

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED']),
  notes: z.string().max(500).optional(),
});

// ==================== REVIEW ====================

export const reviewSchema = z.object({
  dishId: z.string().cuid().optional(),
  orderId: z.string().cuid().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

// ==================== MESSAGE ====================

export const messageSchema = z.object({
  receiverId: z.string().cuid(),
  content: z.string().min(1).max(2000),
});

// ==================== SEARCH ====================

export const searchSchema = z.object({
  q: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  neighborhood: z.string().max(100).optional(),
  cuisineType: z.string().max(50).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().max(200).optional(),
  isVegetarian: z.coerce.boolean().optional(),
  isVegan: z.coerce.boolean().optional(),
  isHalal: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VendorProfileInput = z.infer<typeof vendorProfileSchema>;
export type DishInput = z.infer<typeof dishSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
