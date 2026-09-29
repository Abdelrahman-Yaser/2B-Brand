import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToMany
} from 'typeorm';
import { SupplierOrder } from './supplier-order.entity';

@Entity('suppliers')
export class Supplier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // اسم المصنع/المكتب — مثلاً "مصنع حورس"

  @Column({ nullable: true })
  contactPersonName: string; // اسم الشخص اللي بيرد (حبيبك هناك)

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  whatsappNumber: string; // بصيغة دولية بدون + مثلاً 201012345678

  @Column({ nullable: true })
  location: string; // مكان المصنع

  @Column({ type: 'text', nullable: true })
  notes: string;

  @OneToMany(() => SupplierOrder, (order) => order.supplier)
  orders: SupplierOrder[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
