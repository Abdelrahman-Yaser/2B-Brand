import {
  Controller, Post, Get, Body, Query, Param,
  UseGuards, Request, HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { PaymentMethod } from './payment.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

class InitiatePaymentDto {
  orderId: string;
  method: PaymentMethod;
}

@ApiTags('Payment')
@Controller('payment')
export class PaymentController {
  constructor(
    private paymentService: PaymentService,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  // ── POST /payment/initiate ────────────────────────────────────────────────
  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initiate Paymob payment — returns redirect URL' })
  async initiate(@Request() req, @Body() dto: InitiatePaymentDto) {
    const user = await this.userRepo.findOne({ where: { id: req.user.userId } });
    const { paymentUrl, paymentId } = await this.paymentService.initiatePayment(
      user,
      dto.orderId,
      dto.method,
    );
    return { paymentUrl, paymentId };
  }

  // ── POST /payment/webhook  (Paymob sends here — no auth) ─────────────────
  @Post('webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Paymob webhook — called by Paymob after payment' })
  async webhook(@Body() body: any) {
    await this.paymentService.handleWebhook(body);
    return { received: true };
  }

  // ── GET  /payment/callback (Paymob redirects browser here) ───────────────
  @Get('callback')
  @ApiOperation({ summary: 'Paymob redirect callback after payment attempt' })
  async callback(@Query() query: Record<string, string>) {
    const result = await this.paymentService.handleCallback(query);
    const status = result.success ? 'success' : 'failed';
    return {
      redirect: `${process.env.FRONTEND_URL}/checkout/${status}?orderId=${result.orderId}`,
      ...result,
    };
  }

  // ── GET  /payment/order/:orderId — owner or admin only ────────────────────
  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment status for an order (owner or admin only)' })
  getByOrder(@Request() req, @Param('orderId') orderId: string) {
    const isAdmin = req.user.role === 'admin';
    return this.paymentService.getByOrderId(orderId, req.user.userId, isAdmin);
  }

  // ── GET  /payment — Admin only ────────────────────────────────────────────
  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all payments (Admin only)' })
  getAll() {
    return this.paymentService.getAll();
  }
}
