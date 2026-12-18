import { Router } from 'express';
import prisma from '../config/prisma.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { bookSchema } from '../utils/validators.js';

const router = Router();

const enrichBook = (book) => {
  const reviewCount = book.reviews?.length || 0;
  const avgRating =
    reviewCount > 0
      ? Number((book.reviews.reduce((sum, r) => sum + r.reytinq, 0) / reviewCount).toFixed(1))
      : 0;
  const { reviews, ...rest } = book;
  return {
    ...rest,
    avgRating,
    reviewCount,
  };
};

// GET /api/books
router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      categoryId,
      minPrice,
      maxPrice,
      minRating,
      sort = 'newest',
      page = '1',
      limit = '8',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 8));

    const where = {};
    if (categoryId && Number(categoryId) > 0) {
      where.category_id = Number(categoryId);
    }

    const rawBooks = await prisma.book.findMany({
      where,
      include: {
        category: true,
        reviews: { select: { reytinq: true } },
      },
      orderBy: { yaradilma_tarixi: 'desc' },
    });

    let books = rawBooks.map(enrichBook);

    // Azərbaycan əlifbasına uyğun (Ə/ə, İ/i) canlı axtarış
    const normalizedSearch = search.trim().toLocaleLowerCase('az');
    if (normalizedSearch) {
      books = books.filter(
        (b) =>
          b.ad.toLocaleLowerCase('az').includes(normalizedSearch) ||
          b.muellif.toLocaleLowerCase('az').includes(normalizedSearch)
      );
    }

    // Qiymət aralığı filtri (endirimli qiyməti nəzərə alır)
    if (minPrice !== undefined && minPrice !== '') {
      const minP = Number(minPrice);
      if (!Number.isNaN(minP)) {
        books = books.filter((b) => (b.endirimli_qiymet ?? b.qiymet) >= minP);
      }
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const maxP = Number(maxPrice);
      if (!Number.isNaN(maxP)) {
        books = books.filter((b) => (b.endirimli_qiymet ?? b.qiymet) <= maxP);
      }
    }

    // Minimum reytinq filtri
    if (minRating !== undefined && minRating !== '') {
      const minR = Number(minRating);
      if (!Number.isNaN(minR) && minR > 0) {
        books = books.filter((b) => b.avgRating >= minR);
      }
    }

    // Sıralama
    const effectivePrice = (b) => b.endirimli_qiymet ?? b.qiymet;
    switch (sort) {
      case 'price_asc':
        books.sort((a, b) => effectivePrice(a) - effectivePrice(b));
        break;
      case 'price_desc':
        books.sort((a, b) => effectivePrice(b) - effectivePrice(a));
        break;
      case 'bestseller':
        books.sort((a, b) => b.satis_sayi - a.satis_sayi);
        break;
      case 'rating_desc':
        books.sort((a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount);
        break;
      case 'newest':
      default:
        books.sort((a, b) => b.id - a.id);
        break;
    }

    const total = books.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const safePage = Math.min(pageNum, totalPages);
    const start = (safePage - 1) * limitNum;
    const paginated = books.slice(start, start + limitNum);

    res.json({
      books: paginated,
      pagination: {
        page: safePage,
        limit: limitNum,
        total,
        totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Yanlış kitab identifikatoru.', 400);
    }

    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        category: true,
        reviews: {
          orderBy: { tarix: 'desc' },
          include: {
            user: {
              select: { id: true, ad_soyad: true },
            },
          },
        },
      },
    });

    if (!book) {
      throw new AppError('Kitab tapılmadı.', 404);
    }

    const reviewCount = book.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number((book.reviews.reduce((sum, r) => sum + r.reytinq, 0) / reviewCount).toFixed(1))
        : 0;

    // Oxşar kitablar (eyni kateqoriyadan, özü xaric 4 kitab)
    const relatedRaw = await prisma.book.findMany({
      where: {
        category_id: book.category_id,
        id: { not: book.id },
      },
      include: {
        category: true,
        reviews: { select: { reytinq: true } },
      },
      take: 4,
      orderBy: { satis_sayi: 'desc' },
    });

    res.json({
      book: {
        ...book,
        avgRating,
        reviewCount,
      },
      relatedBooks: relatedRaw.map(enrichBook),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/books (admin)
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = bookSchema.parse(req.body);

    const category = await prisma.category.findUnique({ where: { id: data.category_id } });
    if (!category) {
      throw new AppError('Seçilmiş kateqoriya mövcud deyil.', 400);
    }

    const created = await prisma.book.create({
      data,
      include: { category: true },
    });

    res.status(201).json({
      message: 'Yeni kitab uğurla əlavə edildi.',
      book: { ...created, avgRating: 0, reviewCount: 0 },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id (admin)
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Yanlış kitab identifikatoru.', 400);
    }

    const data = bookSchema.parse(req.body);
    const category = await prisma.category.findUnique({ where: { id: data.category_id } });
    if (!category) {
      throw new AppError('Seçilmiş kateqoriya mövcud deyil.', 400);
    }

    const updated = await prisma.book.update({
      where: { id },
      data,
      include: {
        category: true,
        reviews: { select: { reytinq: true } },
      },
    });

    res.json({
      message: 'Kitab məlumatları yeniləndi.',
      book: enrichBook(updated),
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id (admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Yanlış kitab identifikatoru.', 400);
    }

    await prisma.book.delete({ where: { id } });
    res.json({ message: 'Kitab uğurla silindi.' });
  } catch (err) {
    next(err);
  }
});

export default router;
