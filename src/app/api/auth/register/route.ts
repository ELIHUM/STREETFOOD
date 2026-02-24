// src/app/api/auth/register/route.ts
// Inscription d'un nouvel utilisateur (client ou vendeuse)

import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { apiSuccess, apiError, validateBody, rateLimit } from '@/lib/api';
import { registerSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  // Rate limiting : 5 inscriptions par minute par IP
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(`register:${ip}`, 5, 60_000)) {
    return apiError('Trop de tentatives. Réessayez dans une minute.', 429);
  }

  const result = await validateBody(req, registerSchema);
  if (!('data' in result)) return result;
  const { name, email, password, role } = result.data;

  // Vérifier si l'email existe déjà
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return apiError('Un compte avec cet email existe déjà', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, role },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return apiSuccess({ user, message: 'Compte créé avec succès' }, 201);
}
