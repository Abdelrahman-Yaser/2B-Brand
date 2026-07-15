import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category, CategoryGender } from './entity.ts/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  findAll(gender?: CategoryGender) {
    if (gender) return this.categoryRepository.find({ where: { gender } });
    return this.categoryRepository.find();
  }

  findOne(id: string) {
    return this.categoryRepository.findOne({ where: { id } });
  }

  create(dto: Partial<Category>) {
    const cat = this.categoryRepository.create(dto);
    return this.categoryRepository.save(cat);
  }

  async seed() {
    const count = await this.categoryRepository.count();
    if (count > 0) return;

    const categories = [
      { nameAr: 'كوتشي رجالي', nameEn: 'Men Sneakers', gender: CategoryGender.MEN, slug: 'men-sneakers' },
      { nameAr: 'كوتشي حريمي', nameEn: 'Women Sneakers', gender: CategoryGender.WOMEN, slug: 'women-sneakers' },
      { nameAr: 'تيشرتات رجالي', nameEn: 'Men T-Shirts', gender: CategoryGender.MEN, slug: 'men-tshirts' },
      { nameAr: 'تيشرتات حريمي', nameEn: 'Women T-Shirts', gender: CategoryGender.WOMEN, slug: 'women-tshirts' },
      { nameAr: 'بناطيل رجالي', nameEn: 'Men Pants', gender: CategoryGender.MEN, slug: 'men-pants' },
      { nameAr: 'بناطيل حريمي', nameEn: 'Women Pants', gender: CategoryGender.WOMEN, slug: 'women-pants' },
    ];

    for (const cat of categories) {
      await this.create(cat);
    }
  }
}
