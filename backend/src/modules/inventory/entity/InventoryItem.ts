import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { InventorySale } from './InventorySale';

@Entity('inventory_items')
export class InventoryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // اسم المنتج (مثال: تيشرت أوفر سايز)

  @Column('text', { array: true, default: [] })
  images: string[]; // صور المنتج

  @Column('int')
  totalQuantity: number; // الكمية الكلية اللي اشتريتها

  @Column('int', { default: 0 })
  soldQuantity: number; // الكمية اللي اتباعت (عشان نحسب المتبقي)

  @Column('decimal', { precision: 10, scale: 2 })
  factoryPrice: number; // سعر المصنع للقطعة أو للإجمالي حسب رغبتك

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  additionalExpenses: number; // مصاريف إضافية (شحن، عمالة.. 50 ج مثلا)

  @Column('text', { array: true, default: [] })
  colors: string[]; // الألوان المتاحة

  @OneToMany(() => InventorySale, (sale) => sale.item, { cascade: true })
  sales: InventorySale[]; // عمليات البيع المرتبطة بهذا المنتج

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}