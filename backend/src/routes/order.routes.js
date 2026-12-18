import { Router } from 'express';
import prisma from '../config/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { orderCreateSchema } from '../utils/validators.js';
import { sendOrderNotification } from '../utils/email.js';

const router = Router();

// POST /api/orders
router.post('/', authenticate, async (req, res, next) => {
  try {
    const data = orderCreateSchema.parse(req.body);

    // Eyni kitab bir neçə dəfə göndərilərsə saylarını cəmlə
    const mergedItemsMap = new Map();
    for (const item of data.items) {
      mergedItemsMap.set(item.bookId, (mergedItemsMap.get(item.bookId) || 0) + item.say);
    }
    const mergedItems = Array.from(mergedItemsMap.entries()).map(([bookId, say]) => ({
      bookId,
      say,
    }));

    const createdOrder = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItemsPayload = [];

      for (const item of mergedItems) {
        const book = await tx.book.findUnique({ where: { id: item.bookId } });
        if (!book) {
          throw new AppError(`ID ${item.bookId} olan kitab tapılmadı.`, 404);
        }

        // Atomar stok azaltması (eyni anda iki sifarişdə mənfi stok olmasın)
        const updatedBook = await tx.book.updateMany({
          where: {
            id: book.id,
            stok_sayi: { gte: item.say },
          },
          data: {
            stok_sayi: { decrement: item.say },
            satis_sayi: { increment: item.say },
          },
        });

        if (updatedBook.count === 0) {
          throw new AppError(
            `"${book.ad}" kitabı üçün stok kifayət etmir (mövcud: ${book.stok_sayi} ədəd).`,
            409
          );
        }

        const unitPrice = book.endirimli_qiymet ?? book.qiymet;
        totalAmount += unitPrice * item.say;

        orderItemsPayload.push({
          book_id: book.id,
          say: item.say,
          vahid_qiymet: unitPrice,
        });
      }

      return tx.order.create({
        data: {
          user_id: req.user.id,
          umumi_mebleg: Number(totalAmount.toFixed(2)),
          status: 'Gözləmədə',
          catdirilma_unvani: data.catdirilma_unvani,
          telefon: data.telefon,
          odeme_usulu: data.odeme_usulu,
          items: {
            create: orderItemsPayload,
          },
        },
        include: {
          items: {
            include: {
              book: {
                select: { id: true, ad: true, muellif: true, sekil_url: true },
              },
            },
          },
        },
      });
    });

    try {
      await sendOrderNotification(createdOrder, req.user);
    } catch (emailError) {
      // E-poçt servisi əlçatmaz olsa da, uğurla yaradılmış sifariş saxlanır.
      console.error('Sifariş bildirişi e-poçtla göndərilmədi:', emailError.message);
    }

    res.status(201).json({
      message: 'Sifarişiniz uğurla qəbul edildi!',
      order: createdOrder,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { user_id: req.user.id },
      orderBy: { yaradilma_tarixi: 'desc' },
      include: {
        items: {
          include: {
            book: {
              select: {
                id: true,
                ad: true,
                muellif: true,
                sekil_url: true,
                category: { select: { ad: true } },
              },
            },
          },
        },
      },
    });

    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

export default router;
