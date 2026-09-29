import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Supplier } from './entity/supplier.entity';
import { SupplierOrder } from './entity/supplier-order.entity';
import { SupplierOrderItem } from './entity/supplier-order-item.entity';
import { CreateSupplierDto, CreateSupplierOrderDto } from './dto/suppliers.dto';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private supplierRepo: Repository<Supplier>,

    @InjectRepository(SupplierOrder)
    private orderRepo: Repository<SupplierOrder>,

    @InjectRepository(SupplierOrderItem)
    private orderItemRepo: Repository<SupplierOrderItem>,
  ) {}

  // ── Suppliers ──────────────────────────────────────────────────────────────
  async getAllSuppliers() {
    const suppliers = await this.supplierRepo.find({
      relations: ['orders', 'orders.items'],
      order: { createdAt: 'DESC' },
    });

    // نحسب لكل مصنع: إجمالي عدد الطلبات + إجمالي التكلفة اللي اتصرفت عنده
    return suppliers.map((s) => {
      const totalOrders = s.orders?.length || 0;
      const totalSpent = (s.orders || []).reduce((sum, order) => {
        const orderTotal = (order.items || []).reduce(
          (itemSum, item) => itemSum + Number(item.purchasePrice) * item.quantity,
          0,
        );
        return sum + orderTotal;
      }, 0);

      return { ...s, totalOrders, totalSpent };
    });
  }

  async getSupplierById(id: string) {
    const supplier = await this.supplierRepo.findOne({
      where: { id },
      relations: ['orders', 'orders.items'],
    });
    if (!supplier) throw new NotFoundException('المصنع مش موجود');
    return supplier;
  }

  async createSupplier(dto: CreateSupplierDto) {
    const supplier = this.supplierRepo.create(dto);
    return this.supplierRepo.save(supplier);
  }

  async updateSupplier(id: string, dto: Partial<CreateSupplierDto>) {
    await this.getSupplierById(id);
    await this.supplierRepo.update(id, dto);
    return this.getSupplierById(id);
  }

  async deleteSupplier(id: string) {
    await this.getSupplierById(id);
    await this.supplierRepo.delete(id);
    return { message: 'تم حذف المصنع' };
  }

  // ── Orders ─────────────────────────────────────────────────────────────────
  async createOrder(supplierId: string, dto: CreateSupplierOrderDto) {
    await this.getSupplierById(supplierId); // يتأكد إن المصنع موجود فعلاً

    const order = this.orderRepo.create({
      supplier_id: supplierId,
      productName: dto.productName,
      orderDate: dto.orderDate,
      notes: dto.notes,
      items: dto.items.map((item) =>
        this.orderItemRepo.create({
          color: item.color,
          imageUrl: item.imageUrl,
          quantity: item.quantity,
          purchasePrice: item.purchasePrice,
        }),
      ),
    });

    return this.orderRepo.save(order);
  }

  async updateOrder(orderId: string, dto: CreateSupplierOrderDto) {
    const order = await this.orderRepo.findOne({ where: { id: orderId }, relations: ['items'] });
    if (!order) throw new NotFoundException('الطلب مش موجود');

    // نمسح العناصر القديمة ونحط الجديدة (أبسط من محاولة نطابق كل عنصر بعنصر)
    await this.orderItemRepo.delete({ order_id: orderId });

    order.productName = dto.productName;
    order.orderDate = dto.orderDate;
    order.notes = dto.notes;
    order.items = dto.items.map((item) =>
      this.orderItemRepo.create({
        order_id: orderId,
        color: item.color,
        imageUrl: item.imageUrl,
        quantity: item.quantity,
        purchasePrice: item.purchasePrice,
      }),
    );

    return this.orderRepo.save(order);
  }

  async deleteOrder(orderId: string) {
    const order = await this.orderRepo.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('الطلب مش موجود');
    await this.orderRepo.delete(orderId);
    return { message: 'تم حذف الطلب' };
  }

  // ── Overall stats (للوحة التحكم لو حبيت تعرضها) ───────────────────────────
  async getStats() {
    const suppliers = await this.getAllSuppliers();
    return {
      totalSuppliers: suppliers.length,
      totalOrders: suppliers.reduce((sum, s) => sum + s.totalOrders, 0),
      totalSpent: suppliers.reduce((sum, s) => sum + s.totalSpent, 0),
    };
  }
}
