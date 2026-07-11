import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Order, OrderItem } from '../orders/order.entity';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { Review } from '../reviews/review.entity';
import { WishlistItem } from '../wishlist/wishlist.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, User, Product, Review, WishlistItem])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
