// backend/src/seed.ts
// Run with: npx ts-node src/seed.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CategoriesService } from './modules/categories/categories.service';
import { ProductsService } from './modules/products/products.service';
import { ProductType, ProductGender } from './modules/products/product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { User, UserRole } from './modules/users/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const categoriesService = app.get(CategoriesService);
  const productsService = app.get(ProductsService);
  const userRepo = app.get(getRepositoryToken(User));

  console.log('🌱 Seeding database...');

  // Seed categories
  await categoriesService.seed();
  console.log('✅ Categories seeded');

  // Seed admin user
  const adminExists = await userRepo.findOne({ where: { email: 'admin@2B.com' } });
  if (!adminExists) {
    const admin = userRepo.create({
      name: '2B Admin',
      email: 'admin@2B.com',
      password: await bcrypt.hash('admin123456', 12),
      role: UserRole.ADMIN,
    });
    await userRepo.save(admin);
    console.log('✅ Admin user created: admin@2B.com / admin123456');
  }

  // Seed sample products
  const productCount = await productsService.findAll({ limit: 1 });
  if (productCount.total === 0) {
    const sampleProducts = [
      {
        nameAr: 'كوتشي كلاسيك أبيض',
        nameEn: 'Classic White Sneaker',
        descriptionAr: 'كوتشي كلاسيك بتصميم أبيض نظيف مناسب لكل الأوقات',
        price: 850,
        type: ProductType.SNEAKERS,
        gender: ProductGender.MEN,
        sizes: ['40', '41', '42', '43', '44', '45'],
        colors: ['#FFFFFF', '#F5F5DC', '#D3D3D3'],
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'],
        stock: 50,
        isFeatured: true,
        slug: 'classic-white-sneaker-men',
      },
      {
        nameAr: 'كوتشي رياضي حريمي',
        nameEn: 'Women Sport Sneaker',
        descriptionAr: 'كوتشي رياضي أنيق للمرأة العصرية',
        price: 750,
        salePrice: 620,
        type: ProductType.SNEAKERS,
        gender: ProductGender.WOMEN,
        sizes: ['36', '37', '38', '39', '40'],
        colors: ['#FFB6C1', '#FFFFFF', '#D4A017'],
        images: ['https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600'],
        stock: 35,
        isFeatured: true,
        slug: 'women-sport-sneaker',
      },
      {
        nameAr: 'تيشرت أوفرسايز رجالي',
        nameEn: 'Men Oversized Tee',
        descriptionAr: 'تيشرت أوفرسايز قطن ١٠٠٪ بتصميم عصري',
        price: 320,
        type: ProductType.TSHIRT,
        gender: ProductGender.MEN,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['#000000', '#FFFFFF', '#D3D3D3', '#D4A017'],
        images: ['https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600'],
        stock: 100,
        isFeatured: true,
        slug: 'men-oversized-tee',
      },
      {
        nameAr: 'تيشرت كروب حريمي',
        nameEn: 'Women Crop Tee',
        descriptionAr: 'تيشرت كروب بتصميم أنيق للمرأة',
        price: 280,
        type: ProductType.TSHIRT,
        gender: ProductGender.WOMEN,
        sizes: ['XS', 'S', 'M', 'L'],
        colors: ['#FFB6C1', '#FFFFFF', '#000000', '#E8DFC8'],
        images: ['https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600'],
        stock: 80,
        isFeatured: false,
        slug: 'women-crop-tee',
      },
      {
        nameAr: 'بنطلون كارجو رجالي',
        nameEn: 'Men Cargo Pants',
        descriptionAr: 'بنطلون كارجو واسع بجيوب كتير',
        price: 650,
        type: ProductType.PANTS,
        gender: ProductGender.MEN,
        sizes: ['28', '30', '32', '34', '36'],
        colors: ['#556B2F', '#000000', '#8B8682'],
        images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600'],
        stock: 60,
        isFeatured: true,
        slug: 'men-cargo-pants',
      },
      {
        nameAr: 'بنطلون واسع حريمي',
        nameEn: 'Women Wide Leg Pants',
        descriptionAr: 'بنطلون واسع أنيق مناسب للمكتب والنزهات',
        price: 580,
        salePrice: 480,
        type: ProductType.PANTS,
        gender: ProductGender.WOMEN,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['#000000', '#D4A017', '#C8B9A2'],
        images: ['https://images.unsplash.com/photo-1594938298603-c8148c4b4e09?w=600'],
        stock: 45,
        isFeatured: true,
        slug: 'women-wide-leg-pants',
      },
    ];

    for (const p of sampleProducts) {
      await productsService.create(p as any);
    }
    console.log('✅ Sample products seeded');
  }

  console.log('\n✦ 2B database seeded successfully!\n');
  await app.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
