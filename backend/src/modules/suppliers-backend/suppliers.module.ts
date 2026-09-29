import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SuppliersController } from './suppliers.controller';
import { SuppliersService } from './suppliers.service';
import { Supplier } from './entity/supplier.entity';
import { SupplierOrder } from './entity/supplier-order.entity';
import { SupplierOrderItem } from './entity/supplier-order-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Supplier, SupplierOrder, SupplierOrderItem])],
  controllers: [SuppliersController],
  providers: [SuppliersService],
  exports: [SuppliersService],
})
export class SuppliersModule {}
