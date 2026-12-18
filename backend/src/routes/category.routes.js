import { Router } from 'express';
import prisma from '../config/prisma.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { categorySchema } from '../utils/validators.js';

const router = Router();

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { ad: 'asc' },
      include: {
        _count: { select: { books: true } },
      },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// POST /api/categories (admin)
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = categorySchema.parse(req.body);
    const category = await prisma.category.create({
      data: { ad: data.ad },
      include: { _count: { select: { books: true } } },
    });
    res.status(201).json({
      message: 'Kateqoriya uğurla yaradıldı.',
      category,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/categories/:id (admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Yanlış kateqoriya identifikatoru.', 400);
    }

    const booksCount = await prisma.book.count({ where: { category_id: id } });
    if (booksCount > 0) {
      throw new AppError(
        `Bu kateqoriyada ${booksCount} kitab var. Əvvəlcə həmin kitabları silin və ya başqa kateqoriyaya keçirin.`,
        400
      );
    }

    await prisma.category.delete({ where: { id } });
    res.json({ message: 'Kateqoriya silindi.' });
  } catch (err) {
    next(err);
  }
});

export default router;
