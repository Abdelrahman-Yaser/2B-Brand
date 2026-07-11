import { IsString, IsNotEmpty, IsOptional, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckoutDto {
  @ApiProperty({ example: '12 شارع النيل، المعادي، القاهرة' })
  @IsString()
  @IsNotEmpty({ message: 'عنوان التوصيل مطلوب' })
  @MaxLength(500)
  shippingAddress: string;

  @ApiProperty({ example: '01012345678' })
  @IsString()
  @IsNotEmpty({ message: 'رقم الموبايل مطلوب' })
  @Matches(/^(\+20|0)?1[0-2,5]{1}[0-9]{8}$/, { message: 'رقم الموبايل غير صحيح — لازم يكون رقم مصري صحيح' })
  phone: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;

  @ApiProperty({ required: false, example: '2B20' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  couponCode?: string;
}
