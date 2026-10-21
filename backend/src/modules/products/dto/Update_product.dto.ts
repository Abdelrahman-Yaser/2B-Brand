
import { IsOptional, IsString, } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CreateProductDto } from '../products.service';

export class UpdateProductDto extends CreateProductDto {
  @ApiProperty({ required: false, example: ['https://example.com/image1.jpg', 'https://example.com/image2.jpg'] })
  @IsOptional()
  @IsString({ each: true })
  imageUrlsInput?: string[];
}