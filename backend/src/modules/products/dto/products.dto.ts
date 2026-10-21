import {
  IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum,
  IsArray, IsBoolean, Min, MaxLength, ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ProductType, ProductGender } from '../entity/product.entity';

export class CreateProductDto {
  @ApiProperty({ example: 'كوتشي كلاسيك أبيض' })
  @IsString()
  @IsNotEmpty({ message: 'اسم المنتج بالعربي مطلوب' })
  @MaxLength(200)
  nameAr: string;

  @ApiProperty({ example: 'Classic White Sneaker' })
  @IsString()
  @IsNotEmpty({ message: 'اسم المنتج بالإنجليزي مطلوب' })
  @MaxLength(200)
  nameEn: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @ApiProperty({ example: 850 })
  @IsNumber({}, { message: 'السعر لازم يكون رقم' })
  @Min(0, { message: 'السعر لازم يكون أكبر من صفر' })
  @Type(() => Number)
  price: number;

  @ApiProperty({ required: false, example: 650 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  salePrice?: number;

  @ApiProperty({ enum: ProductType })
  @IsEnum(ProductType, { message: 'النوع لازم يكون sneakers أو tshirt أو pants' })
  type: ProductType;

  @ApiProperty({ enum: ProductGender })
  @IsEnum(ProductGender, { message: 'الجنس لازم يكون men أو women أو unisex' })
  gender: ProductGender;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  sizes?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  colors?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5, { message: 'حد أقصى 5 صور للمنتج' })
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'المخزون لا يمكن أن يكون سالباً' })
  @Type(() => Number)
  stock?: number;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  category_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  slug?: string;
}

export class ProductsFilterDto {
  @ApiProperty({ enum: ProductType, required: false })
  @IsOptional()
  @IsEnum(ProductType)
  type?: ProductType;

  @ApiProperty({ enum: ProductGender, required: false })
  @IsOptional()
  @IsEnum(ProductGender)
  gender?: ProductGender;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isFeatured?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @ApiProperty({ required: false, default: 12 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  limit?: number;
}
