import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard, AdminGuard)   // ← entire controller locked to admin
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Full dashboard data (Admin only)' })
  getDashboard() {
    return this.analyticsService.getDashboard();
  }

  @Get('revenue-chart')
  @ApiOperation({ summary: 'Revenue chart by day (Admin only)' })
  getRevenueChart(@Query('days') days = 30) {
    return this.analyticsService.getRevenueChart(Number(days));
  }

  @Get('top-products')
  @ApiOperation({ summary: 'Top selling products (Admin only)' })
  getTopProducts(@Query('limit') limit = 8) {
    return this.analyticsService.getTopProducts(Number(limit));
  }

  @Get('overview')
  @ApiOperation({ summary: 'KPI overview cards (Admin only)' })
  getOverview() {
    return this.analyticsService.getOverview();
  }
}
