import { z } from 'zod';

export const ALLOWED_ORDER_STATUSES = [
  'Gözləmədə',
  'Təsdiqləndi',
  'Çatdırıldı',
  'Ləğv edildi',
];

export const registerSchema = z.object({
  ad_soyad: z.string().trim().min(2, 'Ad və soyad ən azı 2 simvol olmalıdır.').max(100),
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin.'),
  sifre: z.string().min(6, 'Şifrə ən azı 6 simvol olmalıdır.').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin.'),
  sifre: z.string().min(1, 'Şifrə daxil edilməlidir.'),
});

export const profileUpdateSchema = z
  .object({
    ad_soyad: z.string().trim().min(2, 'Ad və soyad ən azı 2 simvol olmalıdır.').max(100),
    cari_sifre: z.string().optional(),
    yeni_sifre: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.yeni_sifre && data.yeni_sifre.length > 0) {
        return data.yeni_sifre.length >= 6;
      }
      return true;
    },
    { message: 'Yeni şifrə ən azı 6 simvol olmalıdır.', path: ['yeni_sifre'] }
  );

export const categorySchema = z.object({
  ad: z.string().trim().min(2, 'Kateqoriya adı ən azı 2 simvol olmalıdır.').max(60),
});

export const bookSchema = z
  .object({
    ad: z.string().trim().min(1, 'Kitabın adı mütləqdir.').max(200),
    muellif: z.string().trim().min(1, 'Müəllif adı mütləqdir.').max(150),
    tesvir: z.string().trim().min(10, 'Təsvir ən azı 10 simvol olmalıdır.').max(3000),
    qiymet: z.coerce.number().positive('Qiymət 0-dan böyük olmalıdır.'),
    endirimli_qiymet: z.preprocess(
      (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
      z.number().positive('Endirimli qiymət 0-dan böyük olmalıdır.').nullable()
    ),
    sehife_sayi: z.coerce.number().int().positive('Səhifə sayı müsbət tam ədəd olmalıdır.'),
    nesr_ili: z.coerce
      .number()
      .int()
      .min(1450, 'Nəşr ili düzgün deyil.')
      .max(new Date().getFullYear() + 1, 'Nəşr ili gələcək ildən böyük ola bilməz.'),
    stok_sayi: z.coerce.number().int().min(0, 'Stok sayı mənfi ola bilməz.'),
    sekil_url: z.string().trim().max(500).optional().default(''),
    category_id: z.coerce.number().int().positive('Kateqoriya seçilməlidir.'),
  })
  .refine(
    (data) => data.endirimli_qiymet === null || data.endirimli_qiymet < data.qiymet,
    {
      message: 'Endirimli qiymət əsas qiymətdən kiçik olmalıdır.',
      path: ['endirimli_qiymet'],
    }
  )
  .refine(
    (data) =>
      !data.sekil_url ||
      data.sekil_url.startsWith('http://') ||
      data.sekil_url.startsWith('https://') ||
      data.sekil_url.startsWith('/'),
    {
      message: 'Şəkil URL-i http://, https:// və ya / ilə başlamalıdır.',
      path: ['sekil_url'],
    }
  );

export const reviewSchema = z.object({
  reytinq: z.coerce.number().int().min(1, 'Minimum 1 ulduz seçin.').max(5, 'Maksimum 5 ulduz seçə bilərsiniz.'),
  serh: z.string().trim().min(5, 'Şərh ən azı 5 simvol olmalıdır.').max(1000),
});

export const orderCreateSchema = z.object({
  catdirilma_unvani: z.string().trim().min(8, 'Çatdırılma ünvanını ətraflı daxil edin (ən azı 8 simvol).').max(300),
  telefon: z.string().trim().min(7, 'Düzgün əlaqə nömrəsi daxil edin.').max(30),
  odeme_usulu: z.enum(['Qapıda nağd ödəniş', 'Kartla ödəniş (demo)']).default('Qapıda nağd ödəniş'),
  items: z
    .array(
      z.object({
        bookId: z.coerce.number().int().positive(),
        say: z.coerce.number().int().min(1, 'Kitab sayı ən azı 1 olmalıdır.').max(99),
      })
    )
    .min(1, 'Səbət boşdur.'),
});

export const orderStatusSchema = z.object({
  status: z.enum(ALLOWED_ORDER_STATUSES, {
    errorMap: () => ({ message: 'Sifariş statusu düzgün deyil.' }),
  }),
});
