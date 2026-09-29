import {
  Controller, Get, Post, Put, Delete, Body, Param, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto, CreateSupplierOrderDto } from './dto/suppliers.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';

@ApiTags('Suppliers')
@Controller('suppliers')
@UseGuards(JwtAuthGuard, AdminGuard) // ← الموديول ده كله بيانات داخلية حساسة، أدمن بس
@ApiBearerAuth()
export class SuppliersController {
  constructor(private suppliersService: SuppliersService) {}

  // ── Suppliers ──────────────────────────────────────────────────────────────
  @Get('stats')
  @ApiOperation({ summary: 'إحصائيات عامة عن الموردين (Admin)' })
  getStats() {
    return this.suppliersService.getStats();
  }

  @Get()
  @ApiOperation({ summary: 'كل الموردين مع طلباتهم (Admin)' })
  getAll() {
    return this.suppliersService.getAllSuppliers();
  }

  @Get(':id')
  @ApiOperation({ summary: 'مورد واحد بالتفصيل (Admin)' })
  getOne(@Param('id') id: string) {
    return this.suppliersService.getSupplierById(id);
  }

  @Post()
  @ApiOperation({ summary: 'إضافة مورد جديد (Admin)' })
  create(@Body() dto: CreateSupplierDto) {
    return this.suppliersService.createSupplier(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'تعديل بيانات مورد (Admin)' })
  update(@Param('id') id: string, @Body() dto: Partial<CreateSupplierDto>) {
    return this.suppliersService.updateSupplier(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'حذف مورد (Admin)' })
  remove(@Param('id') id: string) {
    return this.suppliersService.deleteSupplier(id);
  }

  // ── Orders ─────────────────────────────────────────────────────────────────
  @Post(':id/orders')
  @ApiOperation({ summary: 'إضافة طلب جديد لمورد (Admin)' })
  createOrder(@Param('id') supplierId: string, @Body() dto: CreateSupplierOrderDto) {
    return this.suppliersService.createOrder(supplierId, dto);
  }

  @Put('orders/:orderId')
  @ApiOperation({ summary: 'تعديل طلب (Admin)' })
  updateOrder(@Param('orderId') orderId: string, @Body() dto: CreateSupplierOrderDto) {
    return this.suppliersService.updateOrder(orderId, dto);
  }

  @Delete('orders/:orderId')
  @ApiOperation({ summary: 'حذف طلب (Admin)' })
  removeOrder(@Param('orderId') orderId: string) {
    return this.suppliersService.deleteOrder(orderId);
  }
}
