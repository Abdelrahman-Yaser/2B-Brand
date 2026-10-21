import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { InventoryItem } from './InventoryItem';

@Entity('inventory_sales')
export class InventorySale {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => InventoryItem, (item) => item.sales, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'itemId' })
  item: InventoryItem;

  @Column()
  itemId: string;

  @Column('int')
  quantitySold: number; // الكمية المباعة (مثلا 100 قطعة)

  @Column('decimal', { precision: 10, scale: 2 })
  sellingPrice: number; // سعر البيع

  @Column()
  buyerName: string; // اسم المشتري (لمين)

  @Column()
  buyerPhone: string; // رقم المشتري

  @Column({ type: 'text', nullable: true })
  notes: string; // ملاحظات

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  saleDate: Date; // تاريخ البيع

  @CreateDateColumn()
  createdAt: Date;
}