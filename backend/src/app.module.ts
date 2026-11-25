import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { ProductsModule } from './modules/products/products.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { CartModule } from './modules/cart/cart.module';
import { OrdersModule } from './modules/orders/orders.module';
import { UsersModule } from './modules/users/users.module';
import { PaymentModule } from './modules/payment/payment.module';
import { UploadModule } from './modules/upload/upload.module';
import { MailModule } from './modules/mail/mail.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { AbandonedCartModule } from './modules/abandoned-cart/abandoned-cart.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { getDatabaseConfig } from './config/database.config';
import { SuppliersModule } from './modules/suppliers-backend/suppliers.module';
import { InventoryModule } from './modules/inventory/suppliers.module';
import { HealthController } from './modules/health/health.controller';

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: getDatabaseConfig,
    }),
    // Global rate limiting — default safety net for the whole API.
    // Stricter limits are applied per-route in AuthController (see @Throttle there).
    ThrottlerModule.forRoot([
      {
        ttl:   60000, // 1 minute window
        limit: 100,   // 100 requests/minute per IP — generous for normal browsing
      },
    ]),
    HttpModule,
    AuthModule,
    ProductsModule,
    CategoriesModule,
    CartModule,
    OrdersModule,
    UsersModule,
    PaymentModule,
    UploadModule,
    MailModule,
    ReviewsModule,
    CouponsModule,
    WishlistModule,
    AnalyticsModule,
    AbandonedCartModule,
    SuppliersModule,
    InventoryModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard, // applied globally; routes can override with @SkipThrottle / @Throttle
    },
  ],
})
export class AppModule {}