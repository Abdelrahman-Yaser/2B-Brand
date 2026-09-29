import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn
} from 'typeorm';
import { SupplierOrder } from './supplier-order.entity';

@Entity('supplier_order_items')
export class SupplierOrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SupplierOrder, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: SupplierOrder;

  @Column()
  order_id: string;

  @Column({ nullable: true })
  color: string; // مثلاً "أسمر" / "أسود" / "بيج"

  @Column({ nullable: true })
  imageUrl: string; // رابط الصورة — بيتحط يدوي من الأدمن

  @Column({ default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  purchasePrice: number; // سعر الوحدة من المصنع (تكلفة، مش سعر البيع)

  @CreateDateColumn()
  createdAt: Date;
}
