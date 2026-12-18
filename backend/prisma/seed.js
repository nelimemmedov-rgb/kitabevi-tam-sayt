import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const BOOK_COVER_URLS = {
  'Əli və Nino': '/book-covers/ali-ve-nino.svg',
  '1984': '/book-covers/1984.svg',
  'Cinayət və Cəza': '/book-covers/cinayet-ve-ceza.svg',
  'Kürk Mantolu Madonna': '/book-covers/kurk-mantolu-madonna.svg',
  'Zamanın Qısa Tarixi': '/book-covers/zamanin-qisa-tarixi.svg',
  Kosmos: '/book-covers/kosmos.svg',
  'Gen: Şəxsi Tarix': '/book-covers/gen-sexsi-tarix.svg',
  'Atomik Vərdişlər': '/book-covers/atomik-verdisler.svg',
  'Sürətli və Yavaş Düşünmə': '/book-covers/suretli-ve-yavas-dusunme.svg',
  'İnsanın Məna Axtarışı': '/book-covers/insanin-mena-axtarisi.svg',
  'Təmiz Kod (Clean Code)': '/book-covers/temiz-kod.svg',
  'Alqoritmlərə Giriş': '/book-covers/alqoritmlere-giris.svg',
  'Sapiens: İnsan Növünün Qısa Tarixi': '/book-covers/sapiens.svg',
  'Azərbaycan Tarixi': '/book-covers/azerbaycan-tarixi.svg',
};

async function main() {
  console.log('Seed prosesi başladı...');

  // Production-da əvvəlcədən bilinən demo şifrələri ilə admin yaratma.
  const isProduction = process.env.NODE_ENV === 'production';
  const adminEmail = (isProduction ? process.env.ADMIN_EMAIL : 'admin@kitabevi.az')?.trim().toLowerCase();
  const adminPassword = isProduction ? process.env.ADMIN_PASSWORD : 'Admin123!';
  if (isProduction && (!adminEmail || !adminPassword || adminPassword.length < 12)) {
    throw new Error('Production seed üçün ADMIN_EMAIL və ən azı 12 simvollu ADMIN_PASSWORD təyin edin.');
  }

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

const admin = await prisma.user.upsert({
  where: { email: 'admin@kitabevi.az' },
  update: {
    sifre_hash: adminPasswordHash,
    rol: 'admin',
  },
  create: {
    ad_soyad: 'Admin İdarəçi',
    email: 'admin@kitabevi.az',
    sifre_hash: adminPasswordHash,
    rol: 'admin',
  },
});
  
  let demoUser = null;
  if (!isProduction) {
    const userPasswordHash = await bcrypt.hash('User1234!', 10);
    demoUser = await prisma.user.upsert({
      where: { email: 'user@kitabevi.az' },
      update: {},
      create: {
        ad_soyad: 'Leyla Məmmədova',
        email: 'user@kitabevi.az',
        sifre_hash: userPasswordHash,
        rol: 'user',
      },
    });
  }

  // 2. Kateqoriyalar (5 ədəd)
  const categoryNames = [
    'Bədii',
    'Elmi',
    'Psixologiya',
    'Proqramlaşdırma',
    'Tarix',
  ];

  const categories = {};
  for (const name of categoryNames) {
    const cat = await prisma.category.upsert({
      where: { ad: name },
      update: {},
      create: { ad: name },
    });
    categories[name] = cat;
  }

  // 3. Kitablar (14 real Azərbaycan və dünya ədəbiyyatı nümunəsi)
  const existingBooksCount = await prisma.book.count();
  if (existingBooksCount === 0) {
    const booksData = [
      {
        ad: 'Əli və Nino',
        muellif: 'Qurban Səid',
        tesvir:
          'XX əsrin əvvəllərində Bakının qədim küçələrində və Qafqazın füsunkar mənzərələrində cərəyan edən, Şərq və Qərb mədəniyyətlərinin qovşağında doğulmuş ölməz sevgi dastanı.',
        qiymet: 16.9,
        endirimli_qiymet: 13.5,
        sehife_sayi: 272,
        nesr_ili: 2022,
        stok_sayi: 24,
        satis_sayi: 148,
        sekil_url: '',
        category_id: categories['Bədii'].id,
      },
      {
        ad: '1984',
        muellif: 'Corc Oruell',
        tesvir:
          'Totalitar rejim, kütləvi nəzarət və düşüncə azadlığı uğrunda mübarizəni təsvir edən dünya ədəbiyyatının ən təsirli antiutopik romanı.',
        qiymet: 15.0,
        endirimli_qiymet: 11.9,
        sehife_sayi: 368,
        nesr_ili: 2023,
        stok_sayi: 18,
        satis_sayi: 192,
        sekil_url: '',
        category_id: categories['Bədii'].id,
      },
      {
        ad: 'Cinayət və Cəza',
        muellif: 'Fyodor Dostoyevski',
        tesvir:
          'Tələbə Raskolnikovun daxili çəkişmələri, vicdan əzabı və insan ruhunun mənəvi təkamülündən bəhs edən klassik psixoloji roman.',
        qiymet: 21.0,
        endirimli_qiymet: null,
        sehife_sayi: 640,
        nesr_ili: 2021,
        stok_sayi: 12,
        satis_sayi: 95,
        sekil_url: '',
        category_id: categories['Bədii'].id,
      },
      {
        ad: 'Kürk Mantolu Madonna',
        muellif: 'Sabahattin Ali',
        tesvir:
          'Tənhalıq, incəsənət və unudulmaz bir məhəbbət hekayəsini incə və dərin psixoloji müşahidələrlə əks etdirən Türk ədəbiyyatının şah əsəri.',
        qiymet: 12.5,
        endirimli_qiymet: 9.9,
        sehife_sayi: 192,
        nesr_ili: 2024,
        stok_sayi: 30,
        satis_sayi: 164,
        sekil_url: '',
        category_id: categories['Bədii'].id,
      },
      {
        ad: 'Zamanın Qısa Tarixi',
        muellif: 'Stiven Hokinq',
        tesvir:
          'Kainatın yaranması, qara dəliklər, zamanın təbiəti və Böyük Partlayış haqqında hər kəsin başa düşəcəyi dildə yazılmış elmi-populyar klassika.',
        qiymet: 19.9,
        endirimli_qiymet: 16.5,
        sehife_sayi: 256,
        nesr_ili: 2022,
        stok_sayi: 15,
        satis_sayi: 110,
        sekil_url: '',
        category_id: categories['Elmi'].id,
      },
      {
        ad: 'Kosmos',
        muellif: 'Karl Saqan',
        tesvir:
          'Qalaktikaların quruluşundan həyatın mənşəyinə qədər bəşəriyyətin elmi səyahətini ilhamverici bir üslubla nəql edən möhtəşəm əsər.',
        qiymet: 24.0,
        endirimli_qiymet: null,
        sehife_sayi: 412,
        nesr_ili: 2023,
        stok_sayi: 8,
        satis_sayi: 74,
        sekil_url: '',
        category_id: categories['Elmi'].id,
      },
      {
        ad: 'Gen: Şəxsi Tarix',
        muellif: 'Siddhartha Mukerci',
        tesvir:
          'İrsiyyət elminin kəşfindən müasir genetik texnologiyalara qədər DNT-nin insan taleyinə təsirini araşdıran dərin elmi kitab.',
        qiymet: 26.5,
        endirimli_qiymet: 22.0,
        sehife_sayi: 592,
        nesr_ili: 2024,
        stok_sayi: 4,
        satis_sayi: 41,
        sekil_url: '',
        category_id: categories['Elmi'].id,
      },
      {
        ad: 'Atomik Vərdişlər',
        muellif: 'Ceyms Klir',
        tesvir:
          'Kiçik gündəlik dəyişikliklər vasitəsilə faydalı vərdişlər formalaşdırmağın və zərərli vərdişlərdən xilas olmağın elmi sübutlu metodları.',
        qiymet: 22.0,
        endirimli_qiymet: 17.9,
        sehife_sayi: 320,
        nesr_ili: 2024,
        stok_sayi: 28,
        satis_sayi: 215,
        sekil_url: '',
        category_id: categories['Psixologiya'].id,
      },
      {
        ad: 'Sürətli və Yavaş Düşünmə',
        muellif: 'Daniel Kaneman',
        tesvir:
          'Nobel mükafatı laureatının insan beyninin iki düşüncə sistemini və qərar qəbuletmə mexanizmlərini izah edən dünya bestselleri.',
        qiymet: 25.0,
        endirimli_qiymet: 21.5,
        sehife_sayi: 512,
        nesr_ili: 2023,
        stok_sayi: 10,
        satis_sayi: 88,
        sekil_url: '',
        category_id: categories['Psixologiya'].id,
      },
      {
        ad: 'İnsanın Məna Axtarışı',
        muellif: 'Viktor Frankl',
        tesvir:
          'Ən ağır sınaqlar qarşısında belə həyatda məna tapmağın gücünü psixoterapevtik təcrübə və logoterapiya üzərindən göstərən dərin kitab.',
        qiymet: 14.0,
        endirimli_qiymet: null,
        sehife_sayi: 196,
        nesr_ili: 2022,
        stok_sayi: 20,
        satis_sayi: 130,
        sekil_url: '',
        category_id: categories['Psixologiya'].id,
      },
      {
        ad: 'Təmiz Kod (Clean Code)',
        muellif: 'Robert S. Martin',
        tesvir:
          'Oxunaqlı, asan dəstəklənən və peşəkar proqram kodu yazmaq üçün prinsiplər, nümunələr və refaktorinq texnikaları toplusu.',
        qiymet: 38.0,
        endirimli_qiymet: 32.5,
        sehife_sayi: 464,
        nesr_ili: 2023,
        stok_sayi: 14,
        satis_sayi: 122,
        sekil_url: '',
        category_id: categories['Proqramlaşdırma'].id,
      },
      {
        ad: 'Alqoritmlərə Giriş',
        muellif: 'Aditya Bhargava',
        tesvir:
          'Çətin alqoritmləri sadə illüstrasiyalar, vizual nümunələr və aydın izahlarla sıfırdan öyrədən praktik proqramlaşdırma bələdçisi.',
        qiymet: 29.9,
        endirimli_qiymet: null,
        sehife_sayi: 288,
        nesr_ili: 2024,
        stok_sayi: 11,
        satis_sayi: 67,
        sekil_url: '',
        category_id: categories['Proqramlaşdırma'].id,
      },
      {
        ad: 'Sapiens: İnsan Növünün Qısa Tarixi',
        muellif: 'Yuval Noah Harari',
        tesvir:
          'Daş dövründən rəqəmsal əsrə qədər Homo sapiens-in dünyanı necə formalaşdırdığını fərqli baxış bucağından təhlil edən bestseller.',
        qiymet: 24.5,
        endirimli_qiymet: 19.9,
        sehife_sayi: 498,
        nesr_ili: 2023,
        stok_sayi: 19,
        satis_sayi: 176,
        sekil_url: '',
        category_id: categories['Tarix'].id,
      },
      {
        ad: 'Azərbaycan Tarixi',
        muellif: 'Süleyman Əliyarlı',
        tesvir:
          'Qədim dövrlərdən müasir zamanadək Azərbaycan xalqının dövlətçilik ənənələri, mədəniyyəti və ictimai-siyasi tarixi haqqında əhatəli mənbə.',
        qiymet: 28.0,
        endirimli_qiymet: null,
        sehife_sayi: 680,
        nesr_ili: 2022,
        stok_sayi: 9,
        satis_sayi: 53,
        sekil_url: '',
        category_id: categories['Tarix'].id,
      },
    ];

    for (const book of booksData) {
      await prisma.book.create({ data: { ...book, sekil_url: BOOK_COVER_URLS[book.ad] || '' } });
    }
  }

  // Mövcud lokal bazaya da üz qabığı yollarını əlavə et; əl ilə qoyulan şəkilləri saxla.
  for (const [ad, sekil_url] of Object.entries(BOOK_COVER_URLS)) {
    await prisma.book.updateMany({ where: { ad, sekil_url: '' }, data: { sekil_url } });
  }

  // 4. Nümunə rəylər və sifarişlər
  const allBooks = await prisma.book.findMany({ orderBy: { id: 'asc' } });
  const findBook = (title) => allBooks.find((b) => b.ad === title);

  if (!isProduction && demoUser) {
  const reviewSamples = [
    {
      bookTitle: 'Əli və Nino',
      userId: demoUser.id,
      reytinq: 5,
      serh: 'Nəfəskəsən bir əsərdir! Bakı atmosferi elə canlı təsvir olunub ki, sanki hadisələrin içindəsən.',
    },
    {
      bookTitle: 'Atomik Vərdişlər',
      userId: demoUser.id,
      reytinq: 5,
      serh: 'Gündəlik rejimimi dəyişməkdə çox kömək oldu. Praktik və aydın yazılmış kitabdır.',
    },
    {
      bookTitle: '1984',
      userId: admin.id,
      reytinq: 4,
      serh: 'Hər kəsin ömründə ən azı bir dəfə oxumalı olduğu dərin və düşündürücü klassika.',
    },
    {
      bookTitle: 'Təmiz Kod (Clean Code)',
      userId: admin.id,
      reytinq: 5,
      serh: 'Proqramçıların masaüstü kitabıdır. Kod keyfiyyətini dərhal yüksəldən prinsiplər var.',
    },
  ];

  for (const r of reviewSamples) {
    const book = findBook(r.bookTitle);
    if (!book) continue;
    await prisma.review.upsert({
      where: {
        user_id_book_id: {
          user_id: r.userId,
          book_id: book.id,
        },
      },
      update: {},
      create: {
        user_id: r.userId,
        book_id: book.id,
        reytinq: r.reytinq,
        serh: r.serh,
      },
    });
  }

  const existingOrdersCount = await prisma.order.count();
  if (existingOrdersCount === 0) {
    const b1 = findBook('Əli və Nino');
    const b2 = findBook('Atomik Vərdişlər');
    const b3 = findBook('Sapiens: İnsan Növünün Qısa Tarixi');

    if (b1 && b2 && b3) {
      await prisma.order.create({
        data: {
          user_id: demoUser.id,
          umumi_mebleg: Number(((b1.endirimli_qiymet ?? b1.qiymet) + (b2.endirimli_qiymet ?? b2.qiymet)).toFixed(2)),
          status: 'Çatdırıldı',
          catdirilma_unvani: 'Bakı ş., Nizami küç. 45, mənzil 12',
          telefon: '+994 50 123 45 67',
          odeme_usulu: 'Kartla ödəniş (demo)',
          items: {
            create: [
              { book_id: b1.id, say: 1, vahid_qiymet: b1.endirimli_qiymet ?? b1.qiymet },
              { book_id: b2.id, say: 1, vahid_qiymet: b2.endirimli_qiymet ?? b2.qiymet },
            ],
          },
        },
      });

      await prisma.order.create({
        data: {
          user_id: demoUser.id,
          umumi_mebleg: Number((b3.endirimli_qiymet ?? b3.qiymet).toFixed(2)),
          status: 'Təsdiqləndi',
          catdirilma_unvani: 'Xırdalan ş., Heydər Əliyev pr. 120',
          telefon: '+994 50 123 45 67',
          odeme_usulu: 'Qapıda nağd ödəniş',
          items: {
            create: [
              { book_id: b3.id, say: 1, vahid_qiymet: b3.endirimli_qiymet ?? b3.qiymet },
            ],
          },
        },
      });
    }
  }
  }

  console.log('Seed uğurla tamamlandı!');
  if (isProduction) {
    console.log(`Production admin hesabı yaradıldı: ${adminEmail}`);
  } else {
    console.log('Lokal demo admin: admin@kitabevi.az / Admin123!');
    console.log('Lokal demo istifadəçi: user@kitabevi.az / User1234!');
  }
}

main()
  .catch((e) => {
    console.error('Seed xətası:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
