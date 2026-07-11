import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, Index
} from 'typeorm';

export enum DiscountType {
  PERCENTAGE = 'percentage', // خصم نسبة مئوية (مثلاً 20%)
  FIXED      = 'fixed',      // خصم مبلغ ثابت (مثلاً 50 ج.م)
  FREE_SHIP  = 'free_ship',  // توصيل مجاني
}

@Entity('coupons')
export class Coupon {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ length: 50 })
  code: string; // e.g. 2B20 / SUMMER50

  @Column({ nullable: true })
  descriptionAr: string;

  @Column({ nullable: true })
  descriptionEn: string;

  @Column({ type: 'enum', enum: DiscountType })
  discountType: DiscountType;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountValue: number; // 20 for 20%, or 50 for 50 EGP

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  minOrderAmount: number; // minimum cart total to apply

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxDiscountAmount: number; // cap for percentage discounts

  @Column({ default: 0 })
  usageLimit: number; // 0 = unlimited

  @Column({ default: 0 })
  usedCount: number;

  @Column({ default: 1 })
  perUserLimit: number; // how many times one user can use it

  @Column({ nullable: true })
  startsAt: Date;

  @Column({ nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'simple-array', nullable: true })
  applicableProductIds: string[]; // empty = applies to all

  @Column({ type: 'simple-array', nullable: true })
  applicableCategoryIds: string[]; // empty = applies to all

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
