import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entity/product.entity';
import { CreateProductDto, ProductsFilterDto } from './dto/products.dto';
import { UpdateProductDto } from './dto/Update_product.dto';
export { CreateProductDto, ProductsFilterDto } from './dto/products.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(filter: ProductsFilterDto = {}) {
    const { page = 1, limit = 12, search, type, gender, categoryId, isFeatured, minPrice, maxPrice } = filter;

    const qb = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.isActive = :active', { active: true });

    if (type) qb.andWhere('product.type = :type', { type });
    if (gender) qb.andWhere('product.gender = :gender', { gender });
    if (categoryId) qb.andWhere('product.category_id = :categoryId', { categoryId });
    if (isFeatured) qb.andWhere('product.isFeatured = :featured', { featured: true });
    if (minPrice) qb.andWhere('product.price >= :minPrice', { minPrice });
    if (maxPrice) qb.andWhere('product.price <= :maxPrice', { maxPrice });
    if (search) {
      qb.andWhere('(product.nameAr ILIKE :search OR product.nameEn ILIKE :search)', {
        search: `%${search}%`
      });
    }

    const total = await qb.getCount();
    const products = await qb.skip((page - 1) * limit).take(limit).getMany();

    return { products, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) throw new NotFoundException('المنتج مش موجود');
    return product;
  }

  async findBySlug(slug: string) {
    const product = await this.productRepository.findOne({ where: { slug } });
    if (!product) throw new NotFoundException('المنتج مش موجود');
    return product;
  }

  async create(dto: CreateProductDto) {
    const product = this.productRepository.create(dto);
    return this.productRepository.save(product);
  }

async update(id: string, updateDto: UpdateProductDto) {
  // 1. استخراج الحقل المسبب للمشكلة وفصله عن باقي البيانات
  const { imageUrlsInput, ...restData } = updateDto;

  // 2. تجهيز البيانات بأسماء العواميد الصحيحة الموجودة في الـ Entity
  const updatePayload = {
    ...restData,
    // استبدل 'images' باسم العمود الفعلي الموجود في Product Entity 
    // إذا كان المورد يرسل الصور، قم بتحديثها
    ...(imageUrlsInput && { images: imageUrlsInput }) 
  };

  // 3. إرسال البيانات المنظفة لـ TypeORM
  await this.productRepository.update(id, updatePayload);

  return this.productRepository.findOne({ where: { id } });
}
  async delete(id: string) {
    await this.findOne(id);
    await this.productRepository.delete(id);
    return { message: 'تم الحذف بنجاح' };
  }

  async getFeatured() {
    return this.productRepository.find({ where: { isFeatured: true, isActive: true }, take: 8 });
  }
}
