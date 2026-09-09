import { Injectable, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Payment, PaymentStatus, PaymentMethod } from './payment.entity';
import { Order, OrderStatus } from '../orders/entity/order.entity';
import { User } from '../users/user.entity';
import { MailService } from '../mail/mail.service';
import * as crypto from 'crypto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private readonly BASE = 'https://accept.paymob.com/api';

  constructor(
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    @InjectRepository(Order)   private orderRepo:   Repository<Order>,
    @InjectRepository(User)    private userRepo:    Repository<User>,
    private config:      ConfigService,
    private http:        HttpService,
    private mailService: MailService,
  ) {}

  // ─── Step 1: auth token ───────────────────────────────────────────────────
  private async getAuthToken(): Promise<string> {
    const res = await firstValueFrom(
      this.http.post(`${this.BASE}/auth/tokens`, {
        api_key: this.config.get('PAYMOB_API_KEY'),
      }),
    );
    return res.data.token;
  }

  // ─── Step 2: register order ───────────────────────────────────────────────
  private async registerOrder(authToken: string, amountCents: number, items: any[]): Promise<string> {
    const res = await firstValueFrom(
      this.http.post(`${this.BASE}/ecommerce/orders`, {
        auth_token: authToken,
        delivery_needed: false,
        amount_cents: amountCents,
        currency: 'EGP',
        items,
      }),
    );
    return String(res.data.id);
  }

  // ─── Step 3: payment key ──────────────────────────────────────────────────
  private async getPaymentKey(
    authToken: string, paymobOrderId: string, amountCents: number,
    integrationId: number, billing: { firstName: string; lastName: string; email: string; phone: string },
  ): Promise<string> {
    const res = await firstValueFrom(
      this.http.post(`${this.BASE}/acceptance/payment_keys`, {
        auth_token: authToken, amount_cents: amountCents,
        expiration: 3600, order_id: paymobOrderId,
        billing_data: {
          first_name: billing.firstName, last_name: billing.lastName,
          email: billing.email, phone_number: billing.phone,
          apartment: 'NA', floor: 'NA', street: 'NA', building: 'NA',
          shipping_method: 'NA', postal_code: 'NA',
          city: 'Cairo', country: 'EG', state: 'Cairo',
        },
        currency: 'EGP', integration_id: integrationId,
        lock_order_when_paid: false,
      }),
    );
    return res.data.token;
  }

  // ─── Initiate payment ─────────────────────────────────────────────────────
  async initiatePayment(user: User, orderId: string, method: PaymentMethod) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['items', 'user'],
    });
    if (!order) throw new BadRequestException('الأوردر مش موجود');
    if (order.user.id !== user.id) {
      throw new ForbiddenException('غير مسموح ليك تدفع على الأوردر ده');
    }

    const integrationId = method === PaymentMethod.CARD
      ? Number(this.config.get('PAYMOB_CARD_INTEGRATION_ID'))
      : Number(this.config.get('PAYMOB_WALLET_INTEGRATION_ID'));

    const iframeId = method === PaymentMethod.CARD
      ? this.config.get('PAYMOB_CARD_IFRAME_ID')
      : this.config.get('PAYMOB_WALLET_IFRAME_ID');

    const amountCents = Math.round(Number(order.total) * 100);
    const paymobItems = order.items.map((i) => ({
      name: i.productNameEn,
      amount_cents: Math.round(Number(i.price) * 100),
      description: `${i.size} / ${i.color}`,
      quantity: i.quantity,
    }));

    const authToken     = await this.getAuthToken();
    const paymobOrderId = await this.registerOrder(authToken, amountCents, paymobItems);
    const nameParts     = (user.name || 'User').split(' ');
    const paymentKey    = await this.getPaymentKey(authToken, paymobOrderId, amountCents, integrationId, {
      firstName: nameParts[0] || 'User',
      lastName:  nameParts[1] || 'User',
      email:     user.email,
      phone:     user.phone || '01000000000',
    });

    const payment = this.paymentRepo.create({
      order_id: orderId, user_id: user.id,
      amount: order.total, status: PaymentStatus.PENDING,
      method, paymobOrderId, paymobPaymentToken: paymentKey,
      paymobIntegrationId: String(integrationId),
    });
    await this.paymentRepo.save(payment);

    return {
      paymentUrl: `https://accept.paymob.com/api/acceptance/iframes/${iframeId}?payment_token=${paymentKey}`,
      paymentId: payment.id,
    };
  }

  // ─── Webhook handler ──────────────────────────────────────────────────────
  async handleWebhook(body: any): Promise<void> {
    const hmacSecret = this.config.get<string>('PAYMOB_HMAC_SECRET');

    if (hmacSecret) {
      const hmacFields = [
        body.obj?.amount_cents, body.obj?.created_at, body.obj?.currency,
        body.obj?.error_occured, body.obj?.has_parent_transaction, body.obj?.id,
        body.obj?.integration_id, body.obj?.is_3d_secure, body.obj?.is_auth,
        body.obj?.is_capture, body.obj?.is_refunded, body.obj?.is_standalone_payment,
        body.obj?.is_voided, body.obj?.order?.id, body.obj?.owner, body.obj?.pending,
        body.obj?.source_data?.pan, body.obj?.source_data?.sub_type,
        body.obj?.source_data?.type, body.obj?.success,
      ];
      const computed = crypto.createHmac('sha512', hmacSecret).update(hmacFields.join('')).digest('hex');
      if (computed !== body.hmac) {
        this.logger.warn('Paymob HMAC mismatch');
        return;
      }
    }

    const txnObj = body.obj;
    if (!txnObj) return;

    const payment = await this.paymentRepo.findOne({ where: { paymobOrderId: String(txnObj.order?.id) } });
    if (!payment) return;

    payment.paymobTransactionId = String(txnObj.id);
    payment.paymobResponse = txnObj;

    // Load order + user for emails
    const order = await this.orderRepo.findOne({ where: { id: payment.order_id }, relations: ['items'] });
    const user  = await this.userRepo.findOne({ where: { id: payment.user_id } });

    if (txnObj.success === true) {
      payment.status = PaymentStatus.SUCCESS;
      await this.orderRepo.update(payment.order_id, { status: OrderStatus.CONFIRMED });
      this.logger.log(`Payment SUCCESS for order ${payment.order_id}`);

      // ✉ Send order confirmed email
      if (user && order) {
        this.mailService.sendOrderConfirmed(
          { name: user.name, email: user.email }, order,
        ).catch(() => {});
      }
    } else {
      payment.status  = PaymentStatus.FAILED;
      payment.failureReason = txnObj.data?.message || 'Payment failed';
      this.logger.warn(`Payment FAILED for order ${payment.order_id}`);

      // ✉ Send payment failed email
      if (user && order) {
        this.mailService.sendPaymentFailed(
          { name: user.name, email: user.email },
          order,
          payment.failureReason,
        ).catch(() => {});
      }
    }

    await this.paymentRepo.save(payment);
  }

  // ─── Redirect callback ────────────────────────────────────────────────────
  async handleCallback(query: Record<string, string>) {
    const payment = await this.paymentRepo.findOne({ where: { paymobOrderId: query.order } });
    return { orderId: payment?.order_id || '', success: query.success === 'true' };
  }

  // userId + isAdmin are passed from the controller — enforces ownership unless admin.
  async getByOrderId(orderId: string, userId: string, isAdmin: boolean) {
    const payment = await this.paymentRepo.findOne({ where: { order_id: orderId } });
    if (!payment) return null;
    if (!isAdmin && payment.user_id !== userId) {
      throw new ForbiddenException('غير مسموح ليك تشوف بيانات الدفع دي');
    }
    return payment;
  }

  async getAll() {
    return this.paymentRepo.find({ order: { createdAt: 'DESC' } });
  }
}
