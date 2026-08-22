import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coupon, DiscountType } from './entity/coupon.entity';
import { CouponUsage } from './entity/coupon-usage.entity';
import { CreateCouponDto } from './dto/coupons.dto';

export { CreateCouponDto } from './dto/coupons.dto';

export interface ApplyResult {
  valid: true;
  coupon: Coupon;
  discountAmount: number;   // EGP amount to deduct
  finalTotal: number;
  freeShipping: boolean;
  message: string;
}

export interface RejectResult {
  valid: false;
  message: string;
}

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private couponRepo: Repository<Coupon>,

    @InjectRepository(CouponUsage)
    private usageRepo: Repository<CouponUsage>,
  ) {}

  // ── Validate & calculate discount (does NOT consume the coupon) ──────────
  async validate(
    code: string,
    userId: string,
    cartTotal: number,
    cartProductIds: string[] = [],
  ): Promise<ApplyResult | RejectResult> {
    const coupon = await this.couponRepo.findOne({
      where: { code: code.toUpperCase().trim(), isActive: true },
    });

    if (!coupon) return { valid: false, message: 'الكود ده مش صح أو منتهي' };

    const now = new Date();

    // Date range check
    if (coupon.startsAt && now < coupon.startsAt) {
      return { valid: false, message: 'الكود ده مش بدأ لسه' };
    }
    if (coupon.expiresAt && now > coupon.expiresAt) {
      return { valid: false, message: 'الكود ده انتهت صلاحيته' };
    }

    // Usage limit
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, message: 'الكود ده اتاستخدم الحد الأقصى' };
    }

    // Minimum order
    if (cartTotal < Number(coupon.minOrderAmount)) {
      return {
        valid: false,
        message: `الحد الأدنى للطلب ${Number(coupon.minOrderAmount).toLocaleString()} ج.م`,
      };
    }

    // Per-user limit
    if (coupon.perUserLimit > 0) {
      const userUsages = await this.usageRepo.count({
        where: { coupon_id: coupon.id, user_id: userId },
      });
      if (userUsages >= coupon.perUserLimit) {
        return { valid: false, message: 'استخدمت الكود ده قبل كده' };
      }
    }

    // Product/category restriction
    if (coupon.applicableProductIds?.length > 0) {
      const hasApplicable = cartProductIds.some((id) =>
        coupon.applicableProductIds.includes(id),
      );
      if (!hasApplicable) {
        return { valid: false, message: 'الكود ده مش ينفع على المنتجات دي' };
      }
    }

    // ── Calculate discount ──────────────────────────────────────────────────
    let discountAmount = 0;
    let freeShipping   = false;
    let message        = '';

    if (coupon.discountType === DiscountType.FREE_SHIP) {
      freeShipping   = true;
      discountAmount = 0;
      message        = '🎉 التوصيل مجاني!';
    } else if (coupon.discountType === DiscountType.PERCENTAGE) {
      discountAmount = (cartTotal * Number(coupon.discountValue)) / 100;
      // Cap if maxDiscountAmount is set
      if (coupon.maxDiscountAmount && discountAmount > Number(coupon.maxDiscountAmount)) {
        discountAmount = Number(coupon.maxDiscountAmount);
      }
      message = `خصم ${coupon.discountValue}% — وفّرت ${discountAmount.toFixed(0)} ج.م`;
    } else {
      // FIXED
      discountAmount = Math.min(Number(coupon.discountValue), cartTotal);
      message        = `خصم ${discountAmount.toLocaleString()} ج.م`;
    }

    discountAmount = Math.round(discountAmount * 100) / 100;
    const finalTotal = Math.max(0, cartTotal - discountAmount);

    return {
      valid: true,
      coupon,
      discountAmount,
      finalTotal,
      freeShipping,
      message,
    };
  }

  // ── Record usage after order placed ──────────────────────────────────────
  async recordUsage(
    couponId: string,
    userId: string,
    orderId: string,
    discountApplied: number,
  ) {
    await this.usageRepo.save(
      this.usageRepo.create({ coupon_id: couponId, user_id: userId, order_id: orderId, discountApplied }),
    );
    await this.couponRepo.increment({ id: couponId }, 'usedCount', 1);
  }

  // ── Admin CRUD ────────────────────────────────────────────────────────────
  async getAll() {
    return this.couponRepo.find({ order: { createdAt: 'DESC' } });
  }

  async getOne(id: string) {
    const c = await this.couponRepo.findOne({ where: { id } });
    if (!c) throw new NotFoundException('الكوبون مش موجود');
    return c;
  }

  async create(dto: CreateCouponDto) {
    dto.code = dto.code.toUpperCase().trim();
    const exists = await this.couponRepo.findOne({ where: { code: dto.code } });
    if (exists) throw new BadRequestException('الكود ده موجود بالفعل');
    const coupon = this.couponRepo.create(dto);
    return this.couponRepo.save(coupon);
  }

  async update(id: string, dto: Partial<CreateCouponDto>) {
    if (dto.code) dto.code = dto.code.toUpperCase().trim();
    await this.couponRepo.update(id, dto);
    return this.getOne(id);
  }

  async remove(id: string) {
    await this.getOne(id);
    await this.couponRepo.delete(id);
    return { message: 'تم الحذف' };
  }

  async toggleActive(id: string) {
    const coupon = await this.getOne(id);
    await this.couponRepo.update(id, { isActive: !coupon.isActive });
    return this.getOne(id);
  }

  // ── Usage history ─────────────────────────────────────────────────────────
  async getUsageHistory(couponId: string) {
    return this.usageRepo.find({
      where: { coupon_id: couponId },
      relations: ['user', 'order'],
      order: { usedAt: 'DESC' },
    });
  }

  // ── Quick stats ───────────────────────────────────────────────────────────
  async getStats() {
    const coupons = await this.couponRepo.find();
    const usages  = await this.usageRepo
      .createQueryBuilder('u')
      .select('SUM(u.discountApplied)', 'totalSaved')
      .getRawOne();

    return {
      totalCoupons:  coupons.length,
      activeCoupons: coupons.filter((c) => c.isActive).length,
      totalUsages:   coupons.reduce((s, c) => s + c.usedCount, 0),
      totalSaved:    parseFloat(usages?.totalSaved || '0'),
    };
  }
}
