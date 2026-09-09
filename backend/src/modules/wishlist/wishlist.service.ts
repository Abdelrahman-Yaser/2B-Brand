import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WishlistItem } from './wishlist.entity';
import { Product } from '../products/entity/product.entity';

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(WishlistItem)
    private wishlistRepo: Repository<WishlistItem>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  // ── Get full wishlist for a user ──────────────────────────────────────────
  async getWishlist(userId: string) {
    const items = await this.wishlistRepo.find({
      where: { user_id: userId },
      relations: ['product', 'product.category'],
      order: { addedAt: 'DESC' },
    });
    return {
      items,
      total: items.length,
    };
  }

  // ── Add product to wishlist ───────────────────────────────────────────────
  async addItem(userId: string, productId: string) {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('المنتج مش موجود');

    const exists = await this.wishlistRepo.findOne({
      where: { user_id: userId, product_id: productId },
    });
    if (exists) throw new ConflictException('المنتج موجود في المفضلة بالفعل');

    const item = this.wishlistRepo.create({ user_id: userId, product_id: productId });
    await this.wishlistRepo.save(item);

    return this.getWishlist(userId);
  }

  // ── Remove product from wishlist ──────────────────────────────────────────
  async removeItem(userId: string, productId: string) {
    const item = await this.wishlistRepo.findOne({
      where: { user_id: userId, product_id: productId },
    });
    if (!item) throw new NotFoundException('المنتج مش في المفضلة');
    await this.wishlistRepo.delete(item.id);
    return this.getWishlist(userId);
  }

  // ── Toggle — add if not exists, remove if exists ──────────────────────────
  async toggle(userId: string, productId: string): Promise<{ added: boolean; wishlist: any }> {
    const exists = await this.wishlistRepo.findOne({
      where: { user_id: userId, product_id: productId },
    });

    if (exists) {
      await this.wishlistRepo.delete(exists.id);
      const wishlist = await this.getWishlist(userId);
      return { added: false, wishlist };
    } else {
      const product = await this.productRepo.findOne({ where: { id: productId } });
      if (!product) throw new NotFoundException('المنتج مش موجود');
      const item = this.wishlistRepo.create({ user_id: userId, product_id: productId });
      await this.wishlistRepo.save(item);
      const wishlist = await this.getWishlist(userId);
      return { added: true, wishlist };
    }
  }

  // ── Check if a product is in user's wishlist ──────────────────────────────
  async isInWishlist(userId: string, productId: string): Promise<boolean> {
    const item = await this.wishlistRepo.findOne({
      where: { user_id: userId, product_id: productId },
    });
    return !!item;
  }

  // ── Check multiple products at once ──────────────────────────────────────
  async checkMany(userId: string, productIds: string[]): Promise<Record<string, boolean>> {
    const items = await this.wishlistRepo.find({ where: { user_id: userId } });
    const set   = new Set(items.map((i) => i.product_id));
    return Object.fromEntries(productIds.map((id) => [id, set.has(id)]));
  }

  // ── Clear entire wishlist ─────────────────────────────────────────────────
  async clear(userId: string) {
    await this.wishlistRepo.delete({ user_id: userId });
    return { items: [], total: 0 };
  }

  // ── Move item from wishlist → cart (returns wishlist after removal) ────────
  async moveToCart(userId: string, productId: string) {
    const item = await this.wishlistRepo.findOne({
      where: { user_id: userId, product_id: productId },
    });
    if (item) await this.wishlistRepo.delete(item.id);
    return this.getWishlist(userId);
  }
}
