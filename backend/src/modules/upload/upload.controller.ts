import {
  Controller, Post, Delete, Body, Param,
  UseGuards, UseInterceptors, UploadedFile, UploadedFiles,
  ParseFilePipe, MaxFileSizeValidator, FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { memoryStorage } from 'multer';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = /image\/(jpeg|jpg|png|webp|gif)/;

@ApiTags('Upload')
@Controller('upload')
@UseGuards(JwtAuthGuard, AdminGuard)   // ← only admins upload product images
@ApiBearerAuth()
export class UploadController {
  constructor(private uploadService: UploadService) {}

  @Post('single')
  @ApiOperation({ summary: 'Upload single image (Admin only)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' }, folder: { type: 'string' } } } })
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async uploadSingle(
    @UploadedFile(new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
        new FileTypeValidator({ fileType: ALLOWED_TYPES }),
      ],
    })) file: Express.Multer.File,
    @Body('folder') folder?: string,
  ) {
    const result = await this.uploadService.uploadFile(file.buffer, folder || '2B/products');
    return { url: result.secureUrl, publicId: result.publicId, width: result.width, height: result.height, bytes: result.bytes, format: result.format };
  }

  @Post('multiple')
  @ApiOperation({ summary: 'Upload up to 5 images (Admin only)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', 5, { storage: memoryStorage() }))
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[], @Body('folder') folder?: string) {
    if (!files?.length) return { urls: [], publicIds: [] };
    const results = await this.uploadService.uploadMany(files, folder || '2B/products');
    return { urls: results.map(r => r.secureUrl), publicIds: results.map(r => r.publicId), files: results };
  }

  @Delete(':publicId')
  @ApiOperation({ summary: 'Delete image from Cloudinary (Admin only)' })
  async deleteFile(@Param('publicId') publicId: string) {
    await this.uploadService.deleteFile(decodeURIComponent(publicId));
    return { message: 'تم الحذف بنجاح' };
  }
}
