# Müvəqqəti link və e-poçt bildirişləri

Layihə frontend və backend-dən ibarətdir. Müvəqqəti ictimai link üçün hər ikisini Git repozitoriyasına yükləyib hosting hesabına qoşmaq lazımdır. Aşağıdakı nümunə Render üçündür.

## Backend xidməti

Render-də yeni **Web Service** yaradın və repozitoriyanı seçin. Müvəqqəti nümayiş üçün **Free** planı kifayət edə bilər:

- Root Directory: `backend`
- Build Command: `npm install && npx prisma generate`
- Start Command: `npx prisma db push && npm run seed && npm start`
- Health Check Path: `/api/health`

Environment Variables bölməsində bunları qurun:

| Ad | Dəyər |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `file:./dev.db` |
| `JWT_SECRET` | Təsadüfi, uzun gizli mətn (ən azı 32 simvol) |
| `ADMIN_EMAIL` | Öz admin e-poçtunuz |
| `ADMIN_PASSWORD` | Güclü admin şifrəsi (ən azı 12 simvol) |
| `CLIENT_URL` | Frontend yayımlandıqdan sonra verilən `https://...` ünvanı |

Render Free backend yuxudan oyandıqdan sonra işləyir, ancaq onun fayl sistemi keçicidir: restart və ya idle-dan sonra SQLite istifadəçi/sifariş bazası sıfırlana bilər. Sifariş e-poçtu göndəriləndən sonra poçtda qalır. Sifarişlərin bazada da saxlanması lazımdırsa, persistent diskli plan və ya ayrıca hosted database lazımdır; Render persistent diski Free backend-ə qoşulmur.

## Frontend xidməti

Render-də **Static Site** yaradın:

- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- `VITE_API_URL`: `https://<backend-xidmet-adiniz>.onrender.com/api`
- Redirect/Rewrite qaydası: `/*` → `/index.html` (React Router üçün)

Frontend linki yarandıqdan sonra backend-dəki `CLIENT_URL`-i həmin linkə uyğun yeniləyib backend-i yenidən deploy edin. `.onrender.com` frontend linkini müəlliməyə göndərə bilərsiniz.

## Sifariş bildirişlərini e-poçta göndərmək

Backend yalnız sifariş uğurla bazaya yazıldıqdan sonra bildiriş göndərməyə çalışır. Resend hesabında **sending access** API açarı yaradın və bu dəyərləri backend hostunun Environment Variables bölməsinə əlavə edin:

| Ad | Dəyər |
|---|---|
| `RESEND_API_KEY` | Resend-dən alınan gizli API açarı |
| `ORDERS_EMAIL` | Sifariş bildirişlərinin çatacağı e-poçt ünvanı |
| `ORDERS_FROM_EMAIL` | Test üçün `KitabEvi <onboarding@resend.dev>` |

API açarını frontend-ə və ya GitHub-a yazmayın. `onboarding@resend.dev` test göndəricisi yalnız Resend hesab sahibinin öz ünvanına məktub göndərə bilir. Başqa ünvana göndərmək üçün Resend-də göndərici domenini doğrulamaq lazımdır. API açarı və alıcı ünvanı qoşulmadan e-poçt bildirişi getməyəcək.

## Ödəniş və hesab təhlükəsizliyi

Kart forması demo interfeysidir: real pul tutulmur və kart nömrəsi/CVV sifariş serverinə göndərilmir. Real ödəniş üçün bank/payment gateway merchant hesabı və onun təhlükəsiz checkout inteqrasiyası lazımdır.

Admin paneldə hesab siyahısı və sifariş məlumatları görünür. Şifrələr bcrypt hash kimi saxlanılır və adminə göstərilmir. Production seed sabit demo hesabları və nümunə sifarişləri yaratmır.
