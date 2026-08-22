import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from './app.module';
import { Category, CategoryGender, CategoryType } from './modules/categories/entity.ts/category.entity';
import { Product, ProductType, ProductGender } from './modules/products/product.entity';

// ============================================================
// 1. الفئات — نوع (type) × جنس (gender)
// ============================================================
const CATEGORIES: Array<{
  nameAr: string; nameEn: string; gender: CategoryGender; type: CategoryType; slug: string;
}> = [
  { nameAr: 'كوتشي رجالي',   nameEn: 'Men Sneakers',   gender: CategoryGender.MEN,    type: CategoryType.SNEAKERS, slug: 'men-sneakers' },
  { nameAr: 'كوتشي حريمي',   nameEn: 'Women Sneakers', gender: CategoryGender.WOMEN,  type: CategoryType.SNEAKERS, slug: 'women-sneakers' },
  { nameAr: 'تيشرت رجالي',   nameEn: 'Men T-Shirts',   gender: CategoryGender.MEN,    type: CategoryType.TSHIRT,   slug: 'men-tshirt' },
  { nameAr: 'تيشرت حريمي',   nameEn: 'Women T-Shirts', gender: CategoryGender.WOMEN,  type: CategoryType.TSHIRT,   slug: 'women-tshirt' },
  { nameAr: 'بنطلون رجالي',  nameEn: 'Men Pants',      gender: CategoryGender.MEN,    type: CategoryType.PANTS,    slug: 'men-pants' },
  { nameAr: 'بنطلون حريمي',  nameEn: 'Women Pants',    gender: CategoryGender.WOMEN,  type: CategoryType.PANTS,    slug: 'women-pants' },
];

// ============================================================
// 2. قوالب أسماء المنتجات لكل نوع (عشان الأسماء متبقاش متكررة بالظبط)
// ============================================================
const NAME_TEMPLATES: Record<CategoryType, { ar: string[]; en: string[] }> = {
  [CategoryType.SNEAKERS]: {
    ar: ['كوتشي رياضي', 'كوتشي كلاسيك', 'كوتشي جري', 'كوتشي كاجوال', 'كوتشي هاي توب'],
    en: ['Sport Sneaker', 'Classic Sneaker', 'Running Shoe', 'Casual Sneaker', 'High-Top Sneaker'],
  },
  [CategoryType.TSHIRT]: {
    ar: ['تيشرت قطن', 'تيشرت أوفرسايز', 'تيشرت بولو', 'تيشرت رياضي', 'تيشرت بيسك'],
    en: ['Cotton T-Shirt', 'Oversized Tee', 'Polo Shirt', 'Sport Tee', 'Basic Tee'],
  },
  [CategoryType.PANTS]: {
    ar: ['بنطلون جينز', 'بنطلون قماش', 'بنطلون رياضي', 'بنطلون شينو', 'بنطلون كارجو'],
    en: ['Denim Jeans', 'Fabric Pants', 'Track Pants', 'Chino Pants', 'Cargo Pants'],
  },
};

const COLORS = ['أسود', 'أبيض', 'كحلي', 'رمادي', 'بيج', 'أحمر'];

const SIZES_BY_TYPE: Record<CategoryType, string[]> = {
  [CategoryType.SNEAKERS]: ['39', '40', '41', '42', '43', '44'],
  [CategoryType.TSHIRT]:   ['S', 'M', 'L', 'XL', 'XXL'],
  [CategoryType.PANTS]:    ['30', '32', '34', '36', '38'],
};

const PRICE_RANGE_BY_TYPE: Record<CategoryType, [number, number]> = {
  [CategoryType.SNEAKERS]: [650, 1400],
  [CategoryType.TSHIRT]:   [220, 450],
  [CategoryType.PANTS]:    [380, 750],
};

// Placeholder images — replace picsum seed with real Cloudinary URLs later if you want.
function placeholderImages(seed: string): string[] {
  return [
    `https://picsum.photos/seed/${seed}-1/600/800`,
    `https://picsum.photos/seed/${seed}-2/600/800`,
  ];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

function pickMany<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

const TOTAL_PRODUCTS = 200;

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const categoryRepo: Repository<Category> = app.get(getRepositoryToken(Category));
  const productRepo:  Repository<Product>  = app.get(getRepositoryToken(Product));

  // ── 1. Upsert categories (skip if already exist by slug) ─────────────────
  console.log('\n📁 جاري إضافة الفئات...');
  const savedCategories: Category[] = [];

  for (const cat of CATEGORIES) {
    let existing = await categoryRepo.findOne({ where: { slug: cat.slug } });
    if (!existing) {
      existing = await categoryRepo.save(categoryRepo.create(cat));
      console.log(`  ✓ اتضافت: ${cat.nameAr}`);
    } else {
      // Make sure `type` is set even if the category was created before this column existed.
      if (!existing.type) {
        existing.type = cat.type;
        existing = await categoryRepo.save(existing);
      }
      console.log(`  → موجودة بالفعل: ${cat.nameAr}`);
    }
    savedCategories.push(existing);
  }

  // ── 2. Generate & insert products, spread evenly across categories ───────
  console.log(`\n📦 جاري توليد ${TOTAL_PRODUCTS} منتج...`);

  const perCategory = Math.ceil(TOTAL_PRODUCTS / savedCategories.length);
  let createdCount = 0;

  for (const category of savedCategories) {
    const templates = NAME_TEMPLATES[category.type];
    const sizes      = SIZES_BY_TYPE[category.type];
    const [minP, maxP] = PRICE_RANGE_BY_TYPE[category.type];

    for (let i = 1; i <= perCategory && createdCount < TOTAL_PRODUCTS; i++) {
      const templateIdx = randomInt(0, templates.ar.length - 1);
      const nameAr = `${templates.ar[templateIdx]} ${category.gender === CategoryGender.MEN ? 'رجالي' : 'حريمي'} ${i}`;
      const nameEn = `${templates.en[templateIdx]} ${category.gender === CategoryGender.MEN ? 'Men' : 'Women'} ${i}`;

      const price = randomInt(minP, maxP);
      const hasSale = Math.random() < 0.25; // 25% of products on sale

      const product = productRepo.create({
        nameAr,
        nameEn,
        descriptionAr: `${nameAr} — جودة عالية وخامات ممتازة، مناسب للاستخدام اليومي.`,
        descriptionEn: `${nameEn} — high quality materials, perfect for everyday wear.`,
        price,
        salePrice: hasSale ? Math.round(price * 0.8) : null,
        type: category.type as unknown as ProductType,   // same string values (sneakers/tshirt/pants)
        gender: category.gender as unknown as ProductGender, // same string values (men/women/unisex)
        sizes: pickMany(sizes, randomInt(3, sizes.length)),
        colors: pickMany(COLORS, randomInt(2, 4)),
        images: placeholderImages(`${category.slug}-${i}`),
        stock: randomInt(5, 60),
        isActive: true,
        isFeatured: Math.random() < 0.08, // ~8% featured
        category_id: category.id,
        slug: `${category.slug}-${i}-${Date.now().toString(36)}`,
      });

      await productRepo.save(product);
      createdCount++;

      if (createdCount % 20 === 0) {
        console.log(`  ... ${createdCount}/${TOTAL_PRODUCTS}`);
      }
    }
  }

  console.log(`\n✦ خلصنا! اتضاف ${createdCount} منتج على ${savedCategories.length} فئة.\n`);

  await app.close();
  process.exit(0);
}

bootstrap().catch((err) => {
  console.error('❌ حصل خطأ:', err);
  process.exit(1);
});