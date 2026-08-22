import {
  IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum,
  IsBoolean, IsArray, IsDateString, Min, Max, MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DiscountType } from '../entity/coupon.entity';

export class CreateCouponDto {
  @ApiProperty({ example: '2B20' })
  @IsString()
  @IsNotEmpty({ message: 'كود الكوبون مطلوب' })
  @MaxLength(50)
  code: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @ApiProperty({ enum: DiscountType })
  @IsEnum(DiscountType, { message: 'نوع الخصم لازم يكون percentage أو fixed أو free_ship' })
  discountType: DiscountType;

  @ApiProperty({ example: 20 })
  @IsNumber()
  @Min(0, { message: 'قيمة الخصم لا يمكن أن تكون سالبة' })
  @Type(() => Number)
  discountValue: number;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minOrderAmount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxDiscountAmount?: number;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'حد الاستخدام لا يمكن أن يكون سالباً' })
  @Type(() => Number)
  usageLimit?: number;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  perUserLimit?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString({}, { message: 'تاريخ البدء غير صحيح' })
  startsAt?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString({}, { message: 'تاريخ الانتهاء غير صحيح' })
  expiresAt?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableProductIds?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableCategoryIds?: string[];
}

export class ValidateCouponDto {
  @ApiProperty({ example: '2B20' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 850 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  cartTotal: number;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  productIds?: string[];
}
