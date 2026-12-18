import { Router } from 'express';
import prisma from '../config/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { reviewSchema } from '../utils/validators.js';

const router = Router();

// POST /api/books/:bookId/reviews
router.post('/books/:bookId/reviews', authenticate, async (req, res, next) => {
  try {
    const bookId = Number(req.params.bookId);
    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new AppError('Yanlış kitab identifikatoru.', 400);
    }

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new AppError('Kitab tapılmadı.', 404);
    }

    const data = reviewSchema.parse(req.body);

    // İstifadəçi artıq rəy yazıbsa yenilənir, yazmayıbsa yaradılır
    const review = await prisma.review.upsert({
      where: {
        user_id_book_id: {
          user_id: req.user.id,
          book_id: bookId,
        },
      },
      update: {
        reytinq: data.reytinq,
        serh: data.serh,
        tarix: new Date(),
      },
      create: {
        user_id: req.user.id,
        book_id: bookId,
        reytinq: data.reytinq,
        serh: data.serh,
      },
      include: {
        user: { select: { id: true, ad_soyad: true } },
      },
    });

    res.status(201).json({
      message: 'Rəyiniz uğurla qeydə alındı.',
      review,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/reviews/:id
router.delete('/reviews/:id', authenticate, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Yanlış rəy identifikatoru.', 400);
    }

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new AppError('Rəy tapılmadı.', 404);
    }

    if (review.user_id !== req.user.id && req.user.rol !== 'admin') {
      throw new AppError('Bu rəyi silmək icazəniz yoxdur.', 403);
    }

    await prisma.review.delete({ where: { id } });
    res.json({ message: 'Rəy silindi.' });
  } catch (err) {
    next(err);
  }
});

export default router;
