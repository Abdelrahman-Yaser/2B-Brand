import {
  Controller, Get, Post, Put, Delete, Patch,
  Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ReviewsService, CreateReviewDto } from './reviews.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  // ── Public ────────────────────────────────────────────────────────────────
  @Get('product/:productId')
  @ApiOperation({ summary: 'Get all approved reviews for a product' })
  getProductReviews(
    @Param('productId') productId: string,
    @Query('page')  page  = 1,
    @Query('limit') limit = 10,
  ) {
    return this.reviewsService.getProductReviews(productId, Number(page), Number(limit));
  }

  // ── Logged-in users ───────────────────────────────────────────────────────
  @Get('my/:productId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getMyReview(@Request() req, @Param('productId') productId: string) {
    return this.reviewsService.getMyReview(req.user.userId, productId);
  }

  @Post('product/:productId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create review (must have bought & received product)' })
  create(@Request() req, @Param('productId') productId: string, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(req.user.userId, productId, dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  update(@Request() req, @Param('id') id: string, @Body() dto: Partial<CreateReviewDto>) {
    return this.reviewsService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  delete(@Request() req, @Param('id') id: string) {
    return this.reviewsService.delete(id, req.user.userId);
  }

  @Patch(':id/helpful')
  markHelpful(@Param('id') id: string) {
    return this.reviewsService.markHelpful(id);
  }

  // ── Admin-only ────────────────────────────────────────────────────────────
  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all reviews (Admin only)' })
  @ApiQuery({ name: 'approved', required: false, type: Boolean })
  getAll(@Query('approved') approved?: string) {
    const val = approved === undefined ? undefined : approved === 'true';
    return this.reviewsService.getAllReviews(val);
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve/reject review (Admin only)' })
  setApproval(@Param('id') id: string, @Body('isApproved') isApproved: boolean) {
    return this.reviewsService.setApproval(id, isApproved);
  }

  @Delete(':id/admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete any review (Admin only)' })
  adminDelete(@Request() req, @Param('id') id: string) {
    return this.reviewsService.delete(id, req.user.userId, true);
  }
}
