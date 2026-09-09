import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderItem, OrderStatus } from './entity/order.entity';
import { CartService } from '../cart/cart.service';
import { MailService } from '../mail/mail.service';
import { CouponsService } from '../coupons/coupons.service';
import { User } from '../users/user.entity';
import { CheckoutDto } from './dto/orders.dto';

export { CheckoutDto } from './dto/orders.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,

    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,

    @InjectRepository(User)
    private userRepository: Repository<User>,

    private cartService: CartService,
    private mailService: MailService,
    private couponsService: CouponsService,
  ) {}

  async createFromCart(userId: string, dto: CheckoutDto) {
    const cart = await this.cartService.getCart(userId);
    if (!cart.items.length) throw new BadRequestException('العربية فاضية');

    const user = await this.userRepository.findOne({ where: { id: userId } });

    const cartTotal = cart.items.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity, 0,
    );

    let discountAmount = 0;
    let freeShipping   = false;
    let couponId: string | null = null;

    // ── Apply coupon if provided ──────────────────────────────────────────
    if (dto.couponCode) {
      const productIds = cart.items.map((i) => i.productId);
      const result = await this.couponsService.validate(
        dto.couponCode, userId, cartTotal, productIds,
      );

      if (!result.valid) throw new BadRequestException(result.message);

      discountAmount = result.discountAmount;
      freeShipping   = result.freeShipping;
      couponId       = result.coupon.id;
    }

    const subtotalAfterCoupon = Math.max(0, cartTotal - discountAmount);
    const deliveryFee = freeShipping ? 0 : subtotalAfterCoupon > 500 ? 0 : 30;
    const total       = subtotalAfterCoupon + deliveryFee;
    const orderNumber = `2B-${Date.now()}`;

    const order = this.orderRepository.create({
      orderNumber,
      user: { id: userId } as any,
      shippingAddress: dto.shippingAddress,
      phone:           dto.phone,
      notes:           dto.notes,
      total,
      deliveryFee,
      // store discount info
      discountAmount,
      couponCode: dto.couponCode?.toUpperCase() || null,
      items: cart.items.map((item) =>
        this.orderItemRepository.create({
          productId:      item.productId,
          productNameAr:  item.productNameAr,
          productNameEn:  item.productNameEn,
          productImage:   item.productImage,
          size:           item.size,
          color:          item.color,
          price:          item.price,
          quantity:       item.quantity,
        }),
      ),
    });

    const saved = await this.orderRepository.save(order);

    // Record coupon usage
    if (couponId) {
      await this.couponsService.recordUsage(couponId, userId, saved.id, discountAmount);
    }

    await this.cartService.clearCart(userId);

    // Send confirmation email
    if (user) {
      this.mailService.sendOrderConfirmed({ name: user.name, email: user.email }, saved).catch(() => {});
    }

    return saved;
  }

  async getUserOrders(userId: string) {
    return this.orderRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  // findOne is used internally (e.g. by updateStatus) — no ownership check.
  async findOne(id: string) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('الأوردر مش موجود');
    return order;
  }

  // findOneForUser is used by the controller — enforces ownership unless admin.
  async findOneForUser(id: string, userId: string, isAdmin: boolean) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!order) throw new NotFoundException('الأوردر مش موجود');
    if (!isAdmin && order.user.id !== userId) {
      throw new ForbiddenException('غير مسموح ليك تشوف الأوردر ده');
    }
    return order;
  }

  async getAllOrders() {
    return this.orderRepository.find({ order: { createdAt: 'DESC' } });
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
    trackingNumber?: string,
    cancelReason?: string,
  ) {
    await this.orderRepository.update(id, { status });
    const order = await this.findOne(id);

    const fullOrder = await this.orderRepository.findOne({
      where: { id },
      relations: ['user', 'items'],
    });
    const user = fullOrder?.user;

    if (user) {
      const u = { name: user.name, email: user.email };
      switch (status) {
        case OrderStatus.CONFIRMED:
          this.mailService.sendOrderConfirmed(u, order).catch(() => {});
          break;
        case OrderStatus.SHIPPED:
          this.mailService.sendOrderShipped(u, order, trackingNumber).catch(() => {});
          break;
        case OrderStatus.DELIVERED:
          this.mailService.sendOrderDelivered(u, order).catch(() => {});
          break;
        case OrderStatus.CANCELLED:
          this.mailService.sendOrderCancelled(u, order, cancelReason).catch(() => {});
          break;
      }
    }

    return order;
  }
}
