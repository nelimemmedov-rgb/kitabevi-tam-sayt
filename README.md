# KitabEvi — Onlayn Kitab Satışı (Full-Stack E-Commerce)

Müasir, tam responsive və 100% Azərbaycan dilində interfeysə malik universitet səviyyəli onlayn kitab mağazası layihəsi.

## Texnologiyalar
- **Frontend:** React 18 (Vite), Tailwind CSS, React Router v6, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express.js, Zod (validasiya), Helmet, CORS
- **Verilənlər Bazası:** SQLite + Prisma ORM (`5.22.0`)
- **Avtorizasiya:** JWT (JSON Web Token) və bcryptjs

## Tələblər
- Node.js **v18** və ya daha yeni versiya
- npm **v9+**

---

## Quraşdırma və İşə Salma (VS Code)

### 1. Backend-i quraşdırın və bazanı hazırlayın
VS Code-da birinci terminalı açın (`Terminal -> New Terminal`):

```bash
cd backend
npm install
```

`.env.example` faylının surətini `.env` adı ilə yaradın:
- **macOS / Linux:** `cp .env.example .env`
- **Windows (PowerShell):** `Copy-Item .env.example .env`

Prisma klientini yaradın, SQLite cədvəllərini qurun və ilkin test məlumatlarını (seed) yükləyin:

```bash
npx prisma generate
npx prisma db push
npm run seed
```

Backend serverini işə salın:

```bash
npm run dev
```
> Server **http://localhost:5000** ünvanında işləyəcək. Yoxlamaq üçün: `http://localhost:5000/api/health`

---

### 2. Frontend-i quraşdırın və işə salın
VS Code-da ikinci terminalı açın (`+` düyməsi ilə):

```bash
cd frontend
npm install
```

`.env.example` faylını `.env` olaraq kopyalayın:
- **macOS / Linux:** `cp .env.example .env`
- **Windows (PowerShell):** `Copy-Item .env.example .env`

Vite inkişaf serverini başladın:

```bash
npm run dev
```
> Sayt **http://localhost:5173** ünvanında açılacaq.

---

## Lokal Demo Hesabları (yalnız inkişaf mühiti)

Seed skripti işə düşdükdən sonra bazaya avtomatik olaraq 5 kateqoriya, 14 kitab, nümunə rəylər, 2 sifariş və aşağıdakı hesablar əlavə olunur:

| Rol | E-poçt | Şifrə |
|---|---|---|
| **Admin** | `admin@kitabevi.az` | `Admin123!` |
| **İstifadəçi** | `user@kitabevi.az` | `User1234!` |

Bu hesablar yalnız `NODE_ENV` production olmadığı zaman yaradılır. İctimai serverdə demo hesabları əvəzinə `ADMIN_EMAIL` və `ADMIN_PASSWORD` ilə öz admin hesabınızı qurun. Yerləşdirmə addımları üçün [DEPLOYMENT.md](DEPLOYMENT.md) faylına baxın.

## Əsas Təhlükəsizlik və Funksionallıq Qeydləri
- **Atomar stok idarəetməsi:** Sifariş veriləndə `prisma.$transaction` daxilində kitabın stok sayı atomar şəkildə azaldılır; mənfi stok və ya eyni anda paralel sifariş xətalarının qarşısı alınır.
- **Ləğv edildikdə stok bərpası:** Admin sifarişi `"Ləğv edildi"` statusuna keçirəndə kitabların sayı avtomatik olaraq stoka geri qaytarılır.
- **Qiymət təhlükəsizliyi:** Sifarişin yekun məbləği həmişə server tərəfində real bazadakı qiymətlərə əsasən yenidən hesablanır.
- **Məlumatların silinməsindən qorunma:** Mövcud sifarişlərdə olan kitablar və içində kitab olan kateqoriyalar təsadüfən silinməyə qarşı qorunur.
- **Offline üz qabığı:** Kitab üçün real `sekil_url` göstərilmədikdə və ya şəkil yüklənmədikdə, `BookCover` komponenti avtomatik olaraq kitabın adına, müəllifinə və kateqoriyasına uyğun tipografik üz qabığı göstərir.
