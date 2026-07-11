# ✦ LUXE Fashion Store

متجر ملابس أونلاين راقي — كوتشي · تيشرتات · بناطيل (رجالي وحريمي)

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 + TypeScript + Tailwind CSS |
| Backend | NestJS + TypeORM |
| Database | PostgreSQL 15 |
| Auth | JWT (Passport.js) |
| State | Zustand |
| Docs | Swagger |

---

## الخطوة الأولى — تشغيل PostgreSQL

```bash
# تشغيل قاعدة البيانات و pgAdmin
docker compose up -d

# pgAdmin هتلاقيه على: http://localhost:5050
# Email: admin@luxe.com
# Password: luxe_admin
```

---

## Backend (NestJS)

```bash
cd backend

# نسخ ملف البيئة
cp .env.example .env

# تثبيت الحزم
npm install

# تشغيل السيرفر (Development)
npm run start:dev
```

السيرفر هيشتغل على: **http://localhost:3001**
Swagger Docs: **http://localhost:3001/api/docs**

### Seed البيانات الأولية

```bash
npx ts-node src/seed.ts
```

هيعمل:
- 6 categories (رجالي + حريمي لكل نوع)
- Admin user: `admin@luxe.com` / `admin123456`
- 6 sample products

---

## Frontend (Next.js)

```bash
cd frontend

# نسخ ملف البيئة
cp .env.example .env.local

# تثبيت الحزم
npm install

# تشغيل (Development)
npm run dev
```

الموقع هيشتغل على: **http://localhost:3000**

---

## هيكل المشروع

```
luxe/
├── docker-compose.yml          # PostgreSQL + pgAdmin
│
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/           # Register, Login, JWT
│   │   │   ├── products/       # CRUD + Filters
│   │   │   ├── categories/     # Men/Women categories
│   │   │   ├── cart/           # Cart management
│   │   │   └── orders/         # Checkout + Order tracking
│   │   ├── common/
│   │   │   └── guards/         # JWT Auth Guard
│   │   ├── config/
│   │   │   └── database.config.ts
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   └── seed.ts
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/         # Navbar, Footer
    │   │   ├── product/        # ProductCard
    │   │   └── cart/           # CartSidebar
    │   ├── pages/
    │   │   ├── index.tsx        # Home (Hero + Featured)
    │   │   ├── products/        # Listing + Detail
    │   │   ├── auth/            # Login + Register
    │   │   ├── checkout/        # Checkout page
    │   │   └── account/         # Orders + Profile
    │   ├── lib/
    │   │   ├── api.ts           # Axios API client
    │   │   └── store.ts         # Zustand (Auth + Cart)
    │   └── styles/
    │       └── globals.css      # Luxury design system
    ├── tailwind.config.js       # Cream/Beige/Gold palette
    └── .env.example
```

---

## API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/register` | تسجيل مستخدم جديد |
| POST | `/api/auth/login` | تسجيل دخول |
| GET | `/api/auth/profile` | بيانات المستخدم |

### Products
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/products` | كل المنتجات + فلاتر |
| GET | `/api/products/featured` | المنتجات المميزة |
| GET | `/api/products/:id` | منتج بالتفصيل |
| POST | `/api/products` | إضافة منتج (Admin) |
| PUT | `/api/products/:id` | تعديل منتج (Admin) |
| DELETE | `/api/products/:id` | حذف منتج (Admin) |

### Cart (يحتاج Login)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/cart` | السلة |
| POST | `/api/cart/items` | إضافة للسلة |
| PUT | `/api/cart/items/:id` | تعديل الكمية |
| DELETE | `/api/cart/items/:id` | حذف من السلة |

### Orders (يحتاج Login)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/orders/checkout` | إتمام الشراء |
| GET | `/api/orders/my` | طلباتي |
| GET | `/api/orders/:id` | تفاصيل طلب |

---

## الألوان (Design System)

```
Cream:  #FAF5E8  (Background)
Beige:  #EDE0C8  (Surfaces)
Gold:   #D4A017  (Accent / CTA)
Dark:   #2C2420  (Text / Dark sections)
```

---

## ملاحظات

- `synchronize: true` شغال في Development — في Production حولها لـ Migrations
- الصور دلوقتي بـ URL — ممكن تضيف Cloudinary أو S3 لاحقاً
- الـ Admin role بس اللي يقدر يضيف/يعدل/يحذف منتجات
