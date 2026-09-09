import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class AddCartItemDto {
  @IsString()
  @IsNotEmpty({ message: 'رقم المنتج مطلوب' })
  productId: string;

  @IsString()
  @IsOptional()
  size: string;

  @IsString()
  @IsOptional()
  color: string;

  @IsNumber()
  @IsOptional()
  quantity?: number;
}