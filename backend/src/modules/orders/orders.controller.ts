import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { OrdersService, CheckoutDto } from './orders.service';
import { OrderStatus } from './entity/order.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)   // ← base guard for the whole controller: must be logged in
@ApiBearerAuth()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Checkout — create order from cart' })
  checkout(@Request() req, @Body() dto: CheckoutDto) {
    return this.ordersService.createFromCart(req.user.userId, dto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my orders' })
  getMyOrders(@Request() req) {
    return this.ordersService.getUserOrders(req.user.userId);
  }

  // ── Owner or Admin only — enforced inside the service ─────────────────────
  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID (owner or admin only)' })
  getOrder(@Request() req, @Param('id') id: string) {
    const isAdmin = req.user.role === 'admin';
    return this.ordersService.findOneForUser(id, req.user.userId, isAdmin);
  }

  // ── Admin-only ─────────────────────────────────────────────────────────────
  @Get()
  @UseGuards(AdminGuard)
  @ApiOperation({ summary: 'Get all orders (Admin only)' })
  getAllOrders() {
    return this.ordersService.getAllOrders();
  }

  @Put(':id/status')
  @UseGuards(AdminGuard)
  @ApiOperation({ summary: 'Update order status — triggers email notification (Admin only)' })
  updateStatus(
    @Param('id') id: string,
    @Body()
    body: {
      status: OrderStatus;
      trackingNumber?: string;
      cancelReason?: string;
    },
  ) {
    return this.ordersService.updateStatus(
      id,
      body.status,
      body.trackingNumber,
      body.cancelReason,
    );
  }
}
