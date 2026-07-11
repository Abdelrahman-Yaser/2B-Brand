import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AbandonedCartService } from './abandoned-cart.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';

@ApiTags('Abandoned Cart')
@Controller('abandoned-cart')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AbandonedCartController {
  constructor(private abandonedCartService: AbandonedCartService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get abandoned cart stats (Admin)' })
  getStats() {
    return this.abandonedCartService.getStats();
  }

  @Post('trigger')
  @ApiOperation({ summary: 'Manually trigger abandoned cart emails (Admin)' })
  trigger() {
    return this.abandonedCartService.triggerManual();
  }
}
