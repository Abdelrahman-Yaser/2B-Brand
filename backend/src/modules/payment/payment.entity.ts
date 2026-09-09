import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn
} from 'typeorm';
import { Order } from '../orders/entity/order.entity';
import { User } from '../users/user.entity';

export enum PaymentStatus {
  PENDING   = 'pending',
  SUCCESS   = 'success',
  FAILED    = 'failed',
  REFUNDED  = 'refunded',
}

export enum PaymentMethod {
  CARD          = 'card',
  VODAFONE_CASH = 'vodafone_cash',
  WALLET        = 'wallet',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, { nullable: false, eager: false })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column()
  order_id: string;

  @ManyToOne(() => User, { nullable: false, eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Column({ type: 'enum', enum: PaymentMethod })
  method: PaymentMethod;

  // Paymob IDs
  @Column({ nullable: true })
  paymobOrderId: string;

  @Column({ nullable: true })
  paymobTransactionId: string;

  @Column({ nullable: true })
  paymobPaymentToken: string;

  @Column({ nullable: true })
  paymobIntegrationId: string;

  // Paymob raw response (for debugging / auditing)
  @Column({ type: 'jsonb', nullable: true })
  paymobResponse: Record<string, any>;

  @Column({ nullable: true })
  failureReason: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
