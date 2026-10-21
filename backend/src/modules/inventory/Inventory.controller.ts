import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { InventoryService } from './Inventory.service';
import { CreateInventoryItemDto, CreateInventorySaleDto } from './dto/CreateInventoryItem.dto';// تأكد من المسار      // تأكد من المسار
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from 'src/common/guards/admin.guard';
@Controller('inventory')
@UseGuards(JwtAuthGuard, AdminGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('item')
  createItem(@Body() dto: CreateInventoryItemDto) {
    return this.inventoryService.createItem(dto);
  }

  @Post('sell')
  sellItem(@Body() dto: CreateInventorySaleDto) {
    return this.inventoryService.sellItem(dto);
  }

  @Get()
  getAllItems() {
    return this.inventoryService.getAllItems();
  }

  @Patch('item/:id')
  updateItem(@Param('id') id: string, @Body() dto: Partial<CreateInventoryItemDto>) {
    return this.inventoryService.updateItem(id, dto);
  }

  @Delete('item/:id')
  deleteItem(@Param('id') id: string) {
    return this.inventoryService.deleteItem(id);
  }
}