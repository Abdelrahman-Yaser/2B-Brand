import {
  Controller, Get, Post, Delete, Patch,
  Param, Body, UseGuards, Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { WishlistService } from './wishlist.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Wishlist')
@Controller('wishlist')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WishlistController {
  constructor(private wishlistService: WishlistService) {}

  // ── GET /wishlist ─────────────────────────────────────────────────────────
  @Get()
  @ApiOperation({ summary: 'Get my wishlist' })
  getWishlist(@Request() req) {
    return this.wishlistService.getWishlist(req.user.userId);
  }

  // ── POST /wishlist/toggle/:productId ─────────────────────────────────────
  @Post('toggle/:productId')
  @ApiOperation({ summary: 'Toggle product in wishlist (add/remove)' })
  toggle(@Request() req, @Param('productId') productId: string) {
    return this.wishlistService.toggle(req.user.userId, productId);
  }

  // ── GET /wishlist/check/:productId ────────────────────────────────────────
  @Get('check/:productId')
  @ApiOperation({ summary: 'Check if product is in my wishlist' })
  check(@Request() req, @Param('productId') productId: string) {
    return this.wishlistService.isInWishlist(req.user.userId, productId)
      .then((inWishlist) => ({ inWishlist }));
  }

  // ── POST /wishlist/check-many ─────────────────────────────────────────────
  @Post('check-many')
  @ApiOperation({ summary: 'Check multiple products at once' })
  checkMany(@Request() req, @Body('productIds') productIds: string[]) {
    return this.wishlistService.checkMany(req.user.userId, productIds);
  }

  // ── DELETE /wishlist/:productId ───────────────────────────────────────────
  @Delete(':productId')
  @ApiOperation({ summary: 'Remove product from wishlist' })
  remove(@Request() req, @Param('productId') productId: string) {
    return this.wishlistService.removeItem(req.user.userId, productId);
  }

  // ── DELETE /wishlist ──────────────────────────────────────────────────────
  @Delete()
  @ApiOperation({ summary: 'Clear entire wishlist' })
  clear(@Request() req) {
    return this.wishlistService.clear(req.user.userId);
  }

  // ── POST /wishlist/move-to-cart/:productId ────────────────────────────────
  @Post('move-to-cart/:productId')
  @ApiOperation({ summary: 'Remove from wishlist (after adding to cart)' })
  moveToCart(@Request() req, @Param('productId') productId: string) {
    return this.wishlistService.moveToCart(req.user.userId, productId);
  }
}
