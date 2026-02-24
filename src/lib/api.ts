// src/lib/api.ts
// Utilitaires pour les API routes Next.js

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { ZodSchema, ZodError } from 'zod';

// ==================== TYPES ====================

export type ApiSession = {
  user: {
    id: string;
    email: string;
    name?: string | null;
    role: 'CLIENT' | 'VENDOR' | 'ADMIN';
    vendorId?: string | null;
  };
};

// ==================== RÉPONSES STANDARD ====================

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { success: false, error: message, details },
    { status }
  );
}

// ==================== AUTH HELPERS ====================

export async function getSession(): Promise<ApiSession | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session as ApiSession;
}

export async function requireAuth(
  requiredRole?: 'CLIENT' | 'VENDOR' | 'ADMIN'
): Promise<ApiSession | NextResponse> {
  const session = await getSession();
  if (!session) return apiError('Non authentifié', 401);

  if (requiredRole) {
    const roleHierarchy = { CLIENT: 0, VENDOR: 1, ADMIN: 2 };
    if (roleHierarchy[session.user.role] < roleHierarchy[requiredRole]) {
      return apiError('Accès non autorisé', 403);
    }
  }

  return session;
}

// ==================== VALIDATION ====================

export async function validateBody<T>(
  req: NextRequest,
  schema: ZodSchema<T>
): Promise<{ data: T } | NextResponse> {
  try {
    const body = await req.json();
    const data = schema.parse(body);
    return { data };
  } catch (err) {
    if (err instanceof ZodError) {
      return apiError('Données invalides', 422, err.flatten());
    }
    return apiError('Corps de requête invalide', 400);
  }
}

export function validateQuery<T>(
  params: Record<string, string>,
  schema: ZodSchema<T>
): { data: T } | NextResponse {
  try {
    const data = schema.parse(params);
    return { data };
  } catch (err) {
    if (err instanceof ZodError) {
      return apiError('Paramètres invalides', 422, err.flatten());
    }
    return apiError('Paramètres de requête invalides', 400);
  }
}

// ==================== RATE LIMITING (simple en mémoire) ====================

const rateLimitStore = new Map<string, { count: number; reset: number }>();

export function rateLimit(
  identifier: string,
  limit = 60,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  if (!entry || now > entry.reset) {
    rateLimitStore.set(identifier, { count: 1, reset: now + windowMs });
    return true;
  }

  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

// ==================== PAGINATION ====================

export function getPaginationMeta(
  total: number,
  page: number,
  limit: number
) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1,
  };
}

// ==================== NUMÉRO DE COMMANDE ====================

export async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 90000) + 10000;
  return `SF-${year}-${random}`;
}
