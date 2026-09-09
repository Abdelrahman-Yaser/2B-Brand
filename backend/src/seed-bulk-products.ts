import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from './app.module';
import { Category } from './modules/categories/entity.ts/category.entity';
import { Product, ProductType, ProductGender } from './modules/products/entity/product.entity';

// ============================================================
// قوالب أسماء المنتجات حسب النوع (type) — مطابقة لقيم الـ enum الحالي
// ============================================================
const NAME_TEMPLATES: Record<string, { ar: string[]; en: string[] }> = {
  hoodie: {
    ar: ['هودي قطن', 'هودي أوفرسايز', 'هودي رياضي', 'هودي مبطن', 'هودي بسحاب'],
    en: ['Cotton Hoodie', 'Oversized Hoodie', 'Sport Hoodie', 'Fleece Hoodie', 'Zip Hoodie'],
  },
  pants: {
    ar: ['بنطلون جينز', 'بنطلون قماش', 'بنطلون رياضي', 'بنطلون شينو', 'بنطلون كارجو'],
    en: ['Denim Jeans', 'Fabric Pants', 'Track Pants', 'Chino Pants', 'Cargo Pants'],
  },
  socks: {
    ar: ['شراب قطن', 'شراب رياضي', 'شراب طويل', 'شراب قصير', 'شراب مضلع'],
    en: ['Cotton Socks', 'Sport Socks', 'Long Socks', 'Ankle Socks', 'Ribbed Socks'],
  },
};

const COLORS = ['أسود', 'أبيض', 'كحلي', 'رمادي', 'بيج', 'أحمر'];

const SIZES_BY_TYPE: Record<string, string[]> = {
  hoodie: ['S', 'M', 'L', 'XL', 'XXL'],
  pants:  ['30', '32', '34', '36', '38'],
  socks:  ['One Size'], // مقاس موحد غالباً
};

const PRICE_RANGE_BY_TYPE: Record<string, [number, number]> = {
  hoodie: [450, 950],
  pants:  [380, 750],
  socks:  [80, 180],
};

function placeholderImages(seed: string): string[] {
  return [
    `https://picsum.photos/seed/${seed}-1/600/800`,
    `https://picsum.photos/seed/${seed}-2/600/800`,
  ];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickMany<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, arr.length));
}

const TOTAL_PRODUCTS = 200;

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const categoryRepo: Repository<Category> = app.get(getRepositoryToken(Category));
  const productRepo:  Repository<Product>  = app.get(getRepositoryToken(Product));

  // ── 1. اجلب كل الفئات الموجودة فعلياً في الداتابيز ────────────────────────
  const categories = await categoryRepo.find();

  if (categories.length === 0) {
    console.error('❌ مفيش فئات في الداتابيز! ضيف الفئات الأول قبل ما تشغّل السكريبت ده.');
    await app.close();
    process.exit(1);
  }

  console.log(`\n📁 لقيت ${categories.length} فئة:`);
  categories.forEach((c) => console.log(`   - ${c.nameAr} (${c.type} / ${c.gender})`));

  // ── 2. تأكد إن كل فئة عندها type معروف عندنا في القوالب ───────────────────
  const validCategories = categories.filter((c) => c.type && NAME_TEMPLATES[c.type]);

  if (validCategories.length === 0) {
    console.error('❌ مفيش أي فئة عندها type متعرّف في NAME_TEMPLATES (hoodie/pants/socks).');
    await app.close();
    process.exit(1);
  }

  // ── 3. ولّد المنتجات موزّعة بالتساوي على الفئات الصالحة ───────────────────
  console.log(`\n📦 جاري توليد ${TOTAL_PRODUCTS} منتج على ${validCategories.length} فئة...`);

  const perCategory = Math.ceil(TOTAL_PRODUCTS / validCategories.length);
  let createdCount = 0;

  for (const category of validCategories) {
    const templates = NAME_TEMPLATES[category.type];
    const sizes = SIZES_BY_TYPE[category.type];
    const [minP, maxP] = PRICE_RANGE_BY_TYPE[category.type];

    for (let i = 1; i <= perCategory && createdCount < TOTAL_PRODUCTS; i++) {
      const templateIdx = randomInt(0, templates.ar.length - 1);
      const genderLabelAr = category.gender === 'men' ? 'رجالي' : category.gender === 'women' ? 'حريمي' : '';
      const genderLabelEn = category.gender === 'men' ? 'Men' : category.gender === 'women' ? 'Women' : '';

      const nameAr = `${templates.ar[templateIdx]} ${genderLabelAr} ${i}`;
      const nameEn = `${templates.en[templateIdx]} ${genderLabelEn} ${i}`;

      const price = randomInt(minP, maxP);
      const hasSale = Math.random() < 0.25;

      const product = productRepo.create({
        nameAr,
        nameEn,
        descriptionAr: `${nameAr} — جودة عالية وخامات ممتازة، مناسب للاستخدام اليومي.`,
        descriptionEn: `${nameEn} — high quality materials, perfect for everyday wear.`,
        price,
        salePrice: hasSale ? Math.round(price * 0.8) : null,
        type: category.type as unknown as ProductType,
        gender: category.gender as unknown as ProductGender,
        sizes: pickMany(sizes, randomInt(Math.min(3, sizes.length), sizes.length)),
        colors: pickMany(COLORS, randomInt(2, 4)),
        images: placeholderImages(`${category.slug}-${i}`),
        stock: randomInt(5, 60),
        isActive: true,
        isFeatured: Math.random() < 0.08,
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

  console.log(`\n✦ خلصنا! اتضاف ${createdCount} منتج على ${validCategories.length} فئة.\n`);

  await app.close();
  process.exit(0);
}

bootstrap().catch((err) => {
  console.error('❌ حصل خطأ:', err);
  process.exit(1);
});