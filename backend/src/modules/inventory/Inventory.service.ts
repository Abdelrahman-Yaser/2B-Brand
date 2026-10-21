import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryItem } from './entity/InventoryItem';
import { InventorySale } from './entity/InventorySale';
import { CreateInventoryItemDto, CreateInventorySaleDto } from './dto/CreateInventoryItem.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(InventoryItem) private itemRepo: Repository<InventoryItem>,
    @InjectRepository(InventorySale) private saleRepo: Repository<InventorySale>,
  ) {}

  // 1. إضافة منتج/مصروف جديد
  async createItem(dto: CreateInventoryItemDto) {
    const item = this.itemRepo.create(dto);
    return await this.itemRepo.save(item);
  }

  // 2. بيع كمية من المنتج
  async sellItem(dto: CreateInventorySaleDto) {
    const item = await this.itemRepo.findOne({ where: { id: dto.itemId } });
    if (!item) throw new NotFoundException('المنتج غير موجود');

    const availableStock = item.totalQuantity - item.soldQuantity;
    if (availableStock < dto.quantitySold) {
      throw new BadRequestException(`الكمية المتاحة (${availableStock}) لا تكفي لإتمام البيع`);
    }

    // حفظ عملية البيع
    const sale = this.saleRepo.create(dto);
    await this.saleRepo.save(sale);

    // تحديث الكمية المباعة في المنتج الأصلي
    item.soldQuantity += dto.quantitySold;
    await this.itemRepo.save(item);

    return sale;
  }

  // 3. عرض كل المنتجات مع مبيعاتها
  async getAllItems() {
    return await this.itemRepo.find({ relations: ['sales'], order: { createdAt: 'DESC' } });
  }

  // 4. تعديل منتج (مصروفات/بيانات)
  async updateItem(id: string, dto: Partial<CreateInventoryItemDto>) {
    await this.itemRepo.update(id, dto);
    return await this.itemRepo.findOne({ where: { id } });
  }

  // 5. حذف منتج (سيحذف المبيعات المرتبطة به تلقائياً بسبب CASCADE)
  async deleteItem(id: string) {
    const result = await this.itemRepo.delete(id);
    if (result.affected === 0) throw new NotFoundException('المنتج غير موجود');
    return { message: 'تم الحذف بنجاح' };
  }
}