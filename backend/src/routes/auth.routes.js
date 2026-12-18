import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { loginSchema, profileUpdateSchema, registerSchema } from '../utils/validators.js';

const router = Router();

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sanitizeUser = (user) => ({
  id: user.id,
  ad_soyad: user.ad_soyad,
  email: user.email,
  rol: user.rol,
  yaradilma_tarixi: user.yaradilma_tarixi,
});

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const normalizedEmail = data.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      throw new AppError('Bu e-poçt ünvanı ilə artıq hesab mövcuddur.', 409);
    }

    const sifre_hash = await bcrypt.hash(data.sifre, 10);
    const user = await prisma.user.create({
      data: {
        ad_soyad: data.ad_soyad,
        email: normalizedEmail,
        sifre_hash,
        rol: 'user',
      },
    });

    const token = signToken(user.id);
    res.status(201).json({
      message: 'Qeydiyyat uğurla tamamlandı.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const normalizedEmail = data.email.toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      throw new AppError('E-poçt və ya şifrə yanlışdır.', 401);
    }

    const isMatch = await bcrypt.compare(data.sifre, user.sifre_hash);
    if (!isMatch) {
      throw new AppError('E-poçt və ya şifrə yanlışdır.', 401);
    }

    const token = signToken(user.id);
    res.json({
      message: 'Hesaba uğurla daxil oldunuz.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  res.json({ user: req.user });
});

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const data = profileUpdateSchema.parse(req.body);
    const updatePayload = { ad_soyad: data.ad_soyad };

    if (data.yeni_sifre && data.yeni_sifre.trim().length > 0) {
      if (!data.cari_sifre) {
        throw new AppError('Şifrəni dəyişmək üçün cari şifrənizi daxil edin.', 400);
      }

      const fullUser = await prisma.user.findUnique({ where: { id: req.user.id } });
      const validCurrent = await bcrypt.compare(data.cari_sifre, fullUser.sifre_hash);
      if (!validCurrent) {
        throw new AppError('Cari şifrə yanlışdır.', 400);
      }

      updatePayload.sifre_hash = await bcrypt.hash(data.yeni_sifre, 10);
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: updatePayload,
    });

    res.json({
      message: 'Profil məlumatları yeniləndi.',
      user: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
