import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import {
  orderConfirmedTemplate,
  orderShippedTemplate,
  orderDeliveredTemplate,
  orderCancelledTemplate,
  paymentFailedTemplate,
  welcomeTemplate,
} from './templates/email.templates';

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private resend: Resend;
  private fromEmail: string;

  constructor(private config: ConfigService) {
    this.resend = new Resend(this.config.get('RESEND_API_KEY'));
    this.fromEmail = this.config.get('MAIL_FROM', '2B Store <orders@2B.com>');
  }

  // ─── Core send method ─────────────────────────────────────────────────────
  async send(options: SendMailOptions): Promise<boolean> {
    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to:   options.to,
        subject: options.subject,
        html: options.html,
      });

      if (error) {
        this.logger.error(`Email failed to ${options.to}: ${error.message}`);
        return false;
      }

      this.logger.log(`Email sent to ${options.to} — id: ${data?.id}`);
      return true;
    } catch (err) {
      this.logger.error(`Email exception: ${err.message}`);
      return false;
    }
  }

  // ─── 1. Welcome (after register) ─────────────────────────────────────────
  async sendWelcome(user: { name: string; email: string }): Promise<void> {
    await this.send({
      to: user.email,
      subject: `✦ أهلاً بك في 2B — ${user.name}`,
      html: welcomeTemplate(user.name),
    });
  }

  // ─── 2. Order Confirmed ───────────────────────────────────────────────────
  async sendOrderConfirmed(user: { name: string; email: string }, order: any): Promise<void> {
    await this.send({
      to: user.email,
      subject: `✦ تم تأكيد طلبك #${order.orderNumber} — 2B`,
      html: orderConfirmedTemplate(user.name, order),
    });
  }

  // ─── 3. Order Shipped ─────────────────────────────────────────────────────
  async sendOrderShipped(
    user: { name: string; email: string },
    order: any,
    trackingNumber?: string,
  ): Promise<void> {
    await this.send({
      to: user.email,
      subject: `📦 طلبك #${order.orderNumber} في الطريق! — 2B`,
      html: orderShippedTemplate(user.name, order, trackingNumber),
    });
  }

  // ─── 4. Order Delivered ───────────────────────────────────────────────────
  async sendOrderDelivered(user: { name: string; email: string }, order: any): Promise<void> {
    await this.send({
      to: user.email,
      subject: `✓ وصلك طلبك #${order.orderNumber} — 2B`,
      html: orderDeliveredTemplate(user.name, order),
    });
  }

  // ─── 5. Order Cancelled ───────────────────────────────────────────────────
  async sendOrderCancelled(
    user: { name: string; email: string },
    order: any,
    reason?: string,
  ): Promise<void> {
    await this.send({
      to: user.email,
      subject: `طلبك #${order.orderNumber} اتألغي — 2B`,
      html: orderCancelledTemplate(user.name, order, reason),
    });
  }

  // ─── 6. Payment Failed ────────────────────────────────────────────────────
  async sendPaymentFailed(
    user: { name: string; email: string },
    order: any,
    failureReason?: string,
  ): Promise<void> {
    await this.send({
      to: user.email,
      subject: `⚠ فشلت عملية الدفع على طلب #${order.orderNumber} — 2B`,
      html: paymentFailedTemplate(user.name, order, failureReason),
    });
  }
}
