import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';

export interface UploadResult {
  url: string;
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(private config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
      api_key:    this.config.get('CLOUDINARY_API_KEY'),
      api_secret: this.config.get('CLOUDINARY_API_SECRET'),
    });
  }

  // ─── Upload a single file buffer ─────────────────────────────────────────
  async uploadFile(
    buffer: Buffer,
    folder: string = '2B/products',
    options: Record<string, any> = {},
  ): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto:best' },
            { fetch_format: 'auto' },
          ],
          ...options,
        },
        (error, result: UploadApiResponse) => {
          if (error) {
            this.logger.error('Cloudinary upload failed', error);
            return reject(new BadRequestException('فشل رفع الصورة'));
          }
          resolve({
            url:       result.url,
            secureUrl: result.secure_url,
            publicId:  result.public_id,
            width:     result.width,
            height:    result.height,
            format:    result.format,
            bytes:     result.bytes,
          });
        },
      );

      // Pipe buffer into stream
      const readable = new Readable();
      readable.push(buffer);
      readable.push(null);
      readable.pipe(stream);
    });
  }

  // ─── Upload multiple files ────────────────────────────────────────────────
  async uploadMany(
    files: Express.Multer.File[],
    folder: string = '2B/products',
  ): Promise<UploadResult[]> {
    const results = await Promise.all(
      files.map((f) => this.uploadFile(f.buffer, folder)),
    );
    return results;
  }

  // ─── Delete image from Cloudinary ─────────────────────────────────────────
  async deleteFile(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (err) {
      this.logger.warn(`Could not delete ${publicId}: ${err.message}`);
    }
  }

  // ─── Delete many ──────────────────────────────────────────────────────────
  async deleteMany(publicIds: string[]): Promise<void> {
    await Promise.all(publicIds.map((id) => this.deleteFile(id)));
  }

  // ─── Generate a thumbnail URL (no upload needed) ─────────────────────────
  getThumbnailUrl(publicId: string, width = 400, height = 500): string {
    return cloudinary.url(publicId, {
      width,
      height,
      crop: 'fill',
      quality: 'auto',
      fetch_format: 'auto',
    });
  }
}
