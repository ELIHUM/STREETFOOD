// src/app/api/upload/route.ts
// POST: Upload d'image (stockage local en dev, S3 en prod)

import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { apiSuccess, apiError, requireAuth } from '@/lib/api';

const MAX_SIZE = 5 * 1024 * 1024; // 5 Mo
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function POST(req: NextRequest) {
  const authResult = await requireAuth();
  if (!('user' in authResult)) return authResult;

  const formData = await req.formData().catch(() => null);
  if (!formData) return apiError('Formulaire invalide', 400);

  const file = formData.get('file') as File | null;
  if (!file) return apiError('Fichier manquant', 400);

  // Validations
  if (!ALLOWED_TYPES.includes(file.type)) {
    return apiError('Type de fichier non supporté. Utilisez JPEG, PNG, WebP ou GIF.', 400);
  }

  if (file.size > MAX_SIZE) {
    return apiError('Fichier trop volumineux. Maximum 5 Mo.', 400);
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // En production : uploader vers S3/Cloudinary
  // En dev : stockage local
  const ext = file.type.split('/')[1];
  const filename = `${uuidv4()}.${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');

  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);

  const url = `/uploads/${filename}`;
  return apiSuccess({ url }, 201);
}
