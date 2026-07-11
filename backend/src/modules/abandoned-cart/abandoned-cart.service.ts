import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan } from 'typeorm';
import { Cart } from '../cart/cart.entity';
import { User } from '../users/user.entity';
import { MailService } from '../mail/mail.service';
import { abandonedCartTemplate } from './abandoned-cart.template';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// How long before a cart is "abandoned" (1 hour)
const ABANDONED_AFTER_MINUTES = 60;
// Don't re-send to same cart within 24 hours
const RESEND_AFTER_HOURS = 24;

@Injectable()
export class AbandonedCartService {
  private readonly logger = new Logger(AbandonedCartService.name);

  constructor(
    @InjectRepository(Cart)
    private cartRepo: Repository<Cart>,

    @InjectRepository(User)
    private userRepo: Repository<User>,

    private mailService: MailService,
  ) {}

  // ── Run every 30 minutes ──────────────────────────────────────────────────
  @Cron(CronExpression.EVERY_30_MINUTES)
  async checkAbandonedCarts(): Promise<void> {
    const now          = new Date();
    const cutoff       = new Date(now.getTime() - ABANDONED_AFTER_MINUTES * 60 * 1000);
    const resendCutoff = new Date(now.getTime() - RESEND_AFTER_HOURS * 60 * 60 * 1000);

    // Find carts that:
    // 1. Have items
    // 2. Were last updated more than 1 hour ago
    // 3. Either never emailed, or emailed more than 24 hours ago
    const carts = await this.cartRepo
      .createQueryBuilder('cart')
      .leftJoinAndSelect('cart.items', 'item')
      .where('cart.updatedAt < :cutoff',   { cutoff })
      .andWhere(
        '(cart.lastAbandonedEmailAt IS NULL OR cart.lastAbandonedEmailAt < :resendCutoff)',
        { resendCutoff },
      )
      .getMany();

    const activeCarts = carts.filter((c) => c.items && c.items.length > 0);

    this.logger.log(`Found ${activeCarts.length} abandoned carts to process`);

    for (const cart of activeCarts) {
      try {
        const user = await this.userRepo.findOne({ where: { id: cart.user_id } });
        if (!user) continue;

        const cartTotal = cart.items.reduce(
          (sum, item) => sum + Number(item.price) * item.quantity,
          0,
        );

        const recoveryUrl = `${FRONTEND_URL}/cart?utm_source=email&utm_medium=abandoned_cart&utm_campaign=recovery`;

        const html = abandonedCartTemplate(
          user.name,
          cart.items,
          cartTotal,
          recoveryUrl,
        );

        await this.mailService.send({
          to:      user.email,
          subject: `${user.name}، نسيت حاجة في سلتك! 🛒 — 2B`,
          html,
        });

        // Mark as emailed
        await this.cartRepo.update(cart.id, {
          lastAbandonedEmailAt: now,
        } as any);

        this.logger.log(`Sent abandoned cart email to ${user.email}`);
      } catch (err) {
        this.logger.error(`Failed to send abandoned cart email: ${err.message}`);
      }
    }
  }

  // ── Manual trigger (for testing from admin) ───────────────────────────────
  async triggerManual(): Promise<{ sent: number }> {
    await this.checkAbandonedCarts();
    return { sent: 0 };
  }

  // ── Stats ─────────────────────────────────────────────────────────────────
  async getStats() {
    const now    = new Date();
    const cutoff = new Date(now.getTime() - ABANDONED_AFTER_MINUTES * 60 * 1000);

    const abandonedCount = await this.cartRepo
      .createQueryBuilder('cart')
      .leftJoin('cart.items', 'item')
      .where('cart.updatedAt < :cutoff', { cutoff })
      .andWhere('item.id IS NOT NULL')
      .getCount();

    const emailedToday = await this.cartRepo
      .createQueryBuilder('cart')
      .where('cart.lastAbandonedEmailAt > :since', {
        since: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      })
      .getCount();

    return { abandonedCarts: abandonedCount, emailsSentToday: emailedToday };
  }
}
