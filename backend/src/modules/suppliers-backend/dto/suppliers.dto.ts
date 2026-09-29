import {
  IsString, IsNotEmpty, IsOptional, IsNumber, IsArray,
  ValidateNested, Min, MaxLength, IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSupplierDto {
  @IsString()
  @IsNotEmpty({ message: 'اسم المصنع مطلوب' })
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  contactPersonName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class SupplierOrderItemDto {
  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  quantity: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  purchasePrice: number;
}

export class CreateSupplierOrderDto {
  @IsString()
  @IsNotEmpty({ message: 'اسم المنتج مطلوب' })
  @MaxLength(200)
  productName: string;

  @IsOptional()
  @IsDateString()
  orderDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SupplierOrderItemDto)
  items: SupplierOrderItemDto[];
}
