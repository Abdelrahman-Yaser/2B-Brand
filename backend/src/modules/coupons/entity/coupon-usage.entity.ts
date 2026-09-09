import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn, Index
} from 'typeorm';
import { Coupon } from './coupon.entity';
import { User } from '../../users/user.entity';
import { Order } from '../../orders/entity/order.entity';

@Entity('coupon_usages')
@Index(['coupon_id', 'user_id'])
export class CouponUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Coupon, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'coupon_id' })
  coupon: Coupon;

  @Column()
  coupon_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_id: string;

  @ManyToOne(() => Order, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ nullable: true })
  order_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  discountApplied: number; // actual EGP amount discounted

  @CreateDateColumn()
  usedAt: Date;
}
