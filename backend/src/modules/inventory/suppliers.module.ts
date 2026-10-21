import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryController } from './Inventory.controller';
import { InventoryService } from './Inventory.service';
import { InventoryItem } from './entity/InventoryItem';
import { InventorySale } from './entity/InventorySale';


@Module({
  imports: [TypeOrmModule.forFeature([InventoryItem,InventorySale ])],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
