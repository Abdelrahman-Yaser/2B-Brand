import { IsString, IsNumber, IsOptional, IsArray, Min } from 'class-validator';

export class CreateInventoryItemDto {
  @IsString()
  name: string;

  @IsArray()
  @IsOptional()
  images?: string[];

  @IsNumber()
  @Min(1)
  totalQuantity: number;

  @IsNumber()
  factoryPrice: number;

  @IsNumber()
  @IsOptional()
  additionalExpenses?: number;

  @IsArray()
  @IsOptional()
  colors?: string[];
}

export class CreateInventorySaleDto {
  @IsString()
  itemId: string;

  @IsNumber()
  @Min(1)
  quantitySold: number;

  @IsNumber()
  sellingPrice: number;

  @IsString()
  buyerName: string;

  @IsString()
  buyerPhone: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsOptional()
  saleDate?: Date;
}