import {
  Controller, Get, Post, Put, Delete, Patch,
  Body, Param, UseGuards, Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CouponsService, CreateCouponDto } from './coupons.service';
import { ValidateCouponDto } from './dto/coupons.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';

@ApiTags('Coupons')
@Controller('coupons')
export class CouponsController {
  constructor(private couponsService: CouponsService) {}

  // ── Public (logged-in users) — validate at checkout ───────────────────────
  @Post('validate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Validate coupon code at checkout' })
  validate(
    @Request() req,
    @Body() body: ValidateCouponDto,
  ) {
    return this.couponsService.validate(body.code, req.user.userId, body.cartTotal, body.productIds || []);
  }

  // ── Admin-only ────────────────────────────────────────────────────────────
  @Get('stats')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Coupon stats (Admin only)' })
  getStats() { return this.couponsService.getStats(); }

  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all coupons (Admin only)' })
  getAll() { return this.couponsService.getAll(); }

  @Get(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  getOne(@Param('id') id: string) { return this.couponsService.getOne(id); }

  @Get(':id/usages')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  getUsages(@Param('id') id: string) { return this.couponsService.getUsageHistory(id); }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create coupon (Admin only)' })
  create(@Body() dto: CreateCouponDto) { return this.couponsService.create(dto); }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  update(@Param('id') id: string, @Body() dto: Partial<CreateCouponDto>) {
    return this.couponsService.update(id, dto);
  }

  @Patch(':id/toggle')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  toggle(@Param('id') id: string) { return this.couponsService.toggleActive(id); }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  remove(@Param('id') id: string) { return this.couponsService.remove(id); }
}
