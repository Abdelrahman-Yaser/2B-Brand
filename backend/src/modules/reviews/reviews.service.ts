import {
  Injectable, NotFoundException,
  ConflictException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './review.entity';
import { Product } from '../products/entity/product.entity';
import { Order, OrderStatus } from '../orders/entity/order.entity';

export class CreateReviewDto {
  rating: number;   // 1-5
  comment?: string;
}

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepo: Repository<Review>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
  ) {}

  // ── Check if user actually bought the product ─────────────────────────────
  private async verifyPurchase(userId: string, productId: string): Promise<boolean> {
    const order = await this.orderRepo
      .createQueryBuilder('order')
      .innerJoin('order.items', 'item')
      .where('order.user_id = :userId', { userId })
      .andWhere('item.productId = :productId', { productId })
      .andWhere('order.status = :status', { status: OrderStatus.DELIVERED })
      .getOne();
    return !!order;
  }

  // ── Create review ─────────────────────────────────────────────────────────
  async create(userId: string, productId: string, dto: CreateReviewDto) {
    if (dto.rating < 1 || dto.rating > 5) {
      throw new BadRequestException('التقييم لازم يكون من 1 لـ 5');
    }

    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('المنتج مش موجود');

    // Verify user bought & received the product
    const bought = await this.verifyPurchase(userId, productId);
    if (!bought) {
      throw new BadRequestException('لازم تشتري المنتج وتستلمه الأول عشان تقيمه');
    }

    // Check duplicate
    const exists = await this.reviewRepo.findOne({
      where: { product_id: productId, user_id: userId },
    });
    if (exists) throw new ConflictException('قيّمت المنتج ده قبل كده');

    const review = this.reviewRepo.create({
      product_id: productId,
      user_id: userId,
      rating: dto.rating,
      comment: dto.comment,
      isApproved: true, // auto-approve; set false if you want moderation
    });
    const saved = await this.reviewRepo.save(review);

    // Update product average rating
    await this.updateProductRating(productId);

    return this.findOne(saved.id);
  }

  // ── Get reviews for a product ─────────────────────────────────────────────
  async getProductReviews(productId: string, page = 1, limit = 10) {
    const [reviews, total] = await this.reviewRepo
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.user', 'user')
      .select([
        'review.id', 'review.rating', 'review.comment',
        'review.helpfulCount', 'review.createdAt',
        'user.id', 'user.name',
      ])
      .where('review.product_id = :productId', { productId })
      .andWhere('review.isApproved = true')
      .orderBy('review.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    // Rating breakdown
    const breakdown = await this.reviewRepo
      .createQueryBuilder('review')
      .select('review.rating', 'rating')
      .addSelect('COUNT(*)', 'count')
      .where('review.product_id = :productId', { productId })
      .andWhere('review.isApproved = true')
      .groupBy('review.rating')
      .getRawMany();

    const ratingMap: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    breakdown.forEach((b) => { ratingMap[Number(b.rating)] = Number(b.count); });

    const avg = total > 0
      ? breakdown.reduce((s, b) => s + Number(b.rating) * Number(b.count), 0) / total
      : 0;

    return {
      reviews,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      averageRating: Math.round(avg * 10) / 10,
      ratingBreakdown: ratingMap,
    };
  }

  // ── Get one review ────────────────────────────────────────────────────────
  async findOne(id: string) {
    return this.reviewRepo.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  // ── Update review ─────────────────────────────────────────────────────────
  async update(id: string, userId: string, dto: Partial<CreateReviewDto>) {
    const review = await this.reviewRepo.findOne({ where: { id, user_id: userId } });
    if (!review) throw new NotFoundException('التقييم مش موجود');
    if (dto.rating && (dto.rating < 1 || dto.rating > 5)) {
      throw new BadRequestException('التقييم لازم يكون من 1 لـ 5');
    }
    await this.reviewRepo.update(id, dto);
    await this.updateProductRating(review.product_id);
    return this.findOne(id);
  }

  // ── Delete review ─────────────────────────────────────────────────────────
  async delete(id: string, userId: string, isAdmin = false) {
    const where: any = isAdmin ? { id } : { id, user_id: userId };
    const review = await this.reviewRepo.findOne({ where });
    if (!review) throw new NotFoundException('التقييم مش موجود');
    const productId = review.product_id;
    await this.reviewRepo.delete(id);
    await this.updateProductRating(productId);
    return { message: 'تم الحذف' };
  }

  // ── Mark review as helpful ────────────────────────────────────────────────
  async markHelpful(id: string) {
    await this.reviewRepo.increment({ id }, 'helpfulCount', 1);
    return this.findOne(id);
  }

  // ── Admin: approve / reject ───────────────────────────────────────────────
  async setApproval(id: string, isApproved: boolean) {
    await this.reviewRepo.update(id, { isApproved });
    const review = await this.reviewRepo.findOne({ where: { id } });
    if (review) await this.updateProductRating(review.product_id);
    return this.findOne(id);
  }

  // ── Admin: get all reviews ────────────────────────────────────────────────
  async getAllReviews(approved?: boolean) {
    const qb = this.reviewRepo
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.user', 'user')
      .leftJoinAndSelect('review.product', 'product')
      .orderBy('review.createdAt', 'DESC');
    if (approved !== undefined) qb.where('review.isApproved = :approved', { approved });
    return qb.getMany();
  }

  // ── Get my review for a product ───────────────────────────────────────────
  async getMyReview(userId: string, productId: string) {
    return this.reviewRepo.findOne({ where: { user_id: userId, product_id: productId } });
  }

  // ── Recalculate & persist avg rating on product ───────────────────────────
  private async updateProductRating(productId: string) {
    const result = await this.reviewRepo
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'avg')
      .addSelect('COUNT(*)', 'count')
      .where('review.product_id = :productId', { productId })
      .andWhere('review.isApproved = true')
      .getRawOne();

    // Store on product (add avgRating + reviewCount columns if not there)
    await this.productRepo
      .createQueryBuilder()
      .update(Product)
      .set({
        avgRating: parseFloat(result?.avg) || 0,
        reviewCount: parseInt(result?.count) || 0,
      } as any)
      .where('id = :productId', { productId })
      .execute();
  }
}
