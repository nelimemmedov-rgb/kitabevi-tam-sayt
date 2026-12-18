import { Router } from 'express';
import prisma from '../config/prisma.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { ALLOWED_ORDER_STATUSES, orderStatusSchema } from '../utils/validators.js';

const router = Router();

// Bütün admin endpoint-ləri token + admin rolu tələb edir
router.use(authenticate, requireAdmin);

// GET /api/admin/users — hesab siyahısı; parolalar heç vaxt qaytarılmır
router.get('/users', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { yaradilma_tarixi: 'desc' },
      select: {
        id: true,
        ad_soyad: true,
        email: true,
        rol: true,
        yaradilma_tarixi: true,
        _count: { select: { orders: true } },
      },
    });

    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [totalBooks, totalUsers, totalOrders, lowStockCount, allOrders, recentOrders] =
      await Promise.all([
        prisma.book.count(),
        prisma.user.count(),
        prisma.order.count(),
        prisma.book.count({ where: { stok_sayi: { lte: 5 } } }),
        prisma.order.findMany({ select: { status: true, umumi_mebleg: true } }),
        prisma.order.findMany({
          take: 5,
          orderBy: { yaradilma_tarixi: 'desc' },
          include: {
            user: { select: { id: true, ad_soyad: true, email: true } },
            items: { select: { say: true } },
          },
        }),
      ]);

    const totalRevenue = Number(
      allOrders
        .filter((o) => o.status !== 'Ləğv edildi')
        .reduce((sum, o) => sum + o.umumi_mebleg, 0)
        .toFixed(2)
    );

    const ordersByStatus = ALLOWED_ORDER_STATUSES.reduce((acc, status) => {
      acc[status] = allOrders.filter((o) => o.status === status).length;
      return acc;
    }, {});

    res.json({
      stats: {
        totalBooks,
        totalUsers,
        totalOrders,
        totalRevenue,
        lowStockCount,
        ordersByStatus,
        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/orders
router.get('/orders', async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { yaradilma_tarixi: 'desc' },
      include: {
        user: { select: { id: true, ad_soyad: true, email: true } },
        items: {
          include: {
            book: { select: { id: true, ad: true, muellif: true } },
          },
        },
      },
    });

    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/orders/:id/status
router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Yanlış sifariş identifikatoru.', 400);
    }

    const { status: newStatus } = orderStatusSchema.parse(req.body);

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!existing) {
        throw new AppError('Sifariş tapılmadı.', 404);
      }

      if (existing.status === newStatus) {
        return tx.order.findUnique({
          where: { id },
          include: {
            user: { select: { id: true, ad_soyad: true, email: true } },
            items: { include: { book: { select: { id: true, ad: true, muellif: true } } } },
          },
        });
      }

      // Ləğv ediləndə stoku geri qaytar
      if (existing.status !== 'Ləğv edildi' && newStatus === 'Ləğv edildi') {
        for (const item of existing.items) {
          const book = await tx.book.findUnique({ where: { id: item.book_id } });
          if (book) {
            await tx.book.update({
              where: { id: item.book_id },
              data: {
                stok_sayi: { increment: item.say },
                satis_sayi: Math.max(0, book.satis_sayi - item.say),
              },
            });
          }
        }
      }

      // Ləğv edilmiş sifariş yenidən aktivləşdirilirsə stoku yoxla və azalt
      if (existing.status === 'Ləğv edildi' && newStatus !== 'Ləğv edildi') {
        for (const item of existing.items) {
          const updatedBook = await tx.book.updateMany({
            where: { id: item.book_id, stok_sayi: { gte: item.say } },
            data: {
              stok_sayi: { decrement: item.say },
              satis_sayi: { increment: item.say },
            },
          });
          if (updatedBook.count === 0) {
            throw new AppError('Sifarişi yenidən aktivləşdirmək üçün stok kifayət etmir.', 409);
          }
        }
      }

      return tx.order.update({
        where: { id },
        data: { status: newStatus },
        include: {
          user: { select: { id: true, ad_soyad: true, email: true } },
          items: { include: { book: { select: { id: true, ad: true, muellif: true } } } },
        },
      });
    });

    res.json({
      message: `Sifariş statusu "${newStatus}" olaraq yeniləndi.`,
      order: updatedOrder,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
