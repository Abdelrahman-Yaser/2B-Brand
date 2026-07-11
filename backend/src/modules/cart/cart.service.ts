import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart, CartItem } from './cart.entity';
import { Product } from '../products/product.entity';

// Only what the client legitimately chooses — never price, never names/images.
export class AddCartItemDto {
  productId: string;
  size: string;
  color: string;
  quantity?: number;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async getCart(userId: string) {
    let cart = await this.cartRepository.findOne({ where: { user_id: userId } });
    if (!cart) {
      cart = this.cartRepository.create({ user_id: userId, items: [] });
      await this.cartRepository.save(cart);
    }
    return cart;
  }

  async addItem(userId: string, dto: AddCartItemDto) {
    // Always load the real product from the DB — price, name, and image are
    // taken from here, never trusted from the client request body.
    const product = await this.productRepository.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('المنتج مش موجود');
    if (!product.isActive) throw new BadRequestException('المنتج غير متاح حالياً');

    const realPrice = Number(product.salePrice || product.price);
    const quantity   = dto.quantity && dto.quantity > 0 ? dto.quantity : 1;

    const cart = await this.getCart(userId);
    const existing = cart.items.find(
      i => i.productId === dto.productId && i.size === dto.size && i.color === dto.color
    );

    if (existing) {
      await this.cartItemRepository.update(existing.id, {
        quantity: existing.quantity + quantity,
        price: realPrice, // refresh price in case it changed since first add
      });
    } else {
      const newItem = this.cartItemRepository.create({
        productId:     product.id,
        productNameAr: product.nameAr,
        productNameEn: product.nameEn,
        productImage:  product.images?.[0] || '',
        price:         realPrice,
        size:          dto.size,
        color:         dto.color,
        quantity,
        cart,
      });
      await this.cartItemRepository.save(newItem);
    }

    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string) {
    await this.cartItemRepository.delete(itemId);
    return this.getCart(userId);
  }

  async updateQuantity(userId: string, itemId: string, quantity: number) {
    if (quantity <= 0) return this.removeItem(userId, itemId);
    await this.cartItemRepository.update(itemId, { quantity });
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.getCart(userId);
    await this.cartItemRepository.delete({ cart: { id: cart.id } } as any);
    return this.getCart(userId);
  }
}
