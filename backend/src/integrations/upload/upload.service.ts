import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';

export interface UploadResult {
  url: string;
  publicId?: string;
  originalName: string;
  size: number;
  mimeType: string;
}

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly isCloudinaryConfigured: boolean;

  constructor(private readonly configService: ConfigService) {
    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
      this.isCloudinaryConfigured = true;
      this.logger.log(`Cloudinary configured successfully with cloud: ${cloudName}`);
    } else {
      this.isCloudinaryConfigured = false;
      this.logger.warn('Cloudinary credentials not provided. Using local disk storage fallback for uploads.');
      this.ensureLocalUploadsDirectory();
    }
  }

  private ensureLocalUploadsDirectory() {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestException('No file provided for upload');
    }

    if (this.isCloudinaryConfigured) {
      return this.uploadToCloudinary(file);
    } else {
      return this.uploadToLocalStorage(file);
    }
  }

  private async uploadToCloudinary(file: Express.Multer.File): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'task-management-attachments',
          resource_type: 'auto',
        },
        (error, result: UploadApiResponse) => {
          if (error) {
            this.logger.error(`Cloudinary upload failed: ${error.message}`);
            return reject(new BadRequestException(`Failed to upload to Cloudinary: ${error.message}`));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            originalName: file.originalname,
            size: file.size,
            mimeType: file.mimetype,
          });
        },
      );

      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  private async uploadToLocalStorage(file: Express.Multer.File): Promise<UploadResult> {
    const uploadDir = path.join(process.cwd(), 'uploads');
    const fileExt = path.extname(file.originalname);
    const uniqueFilename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${fileExt}`;
    const filePath = path.join(uploadDir, uniqueFilename);

    fs.writeFileSync(filePath, file.buffer);

    const port = this.configService.get<number>('PORT') || 4000;
    const url = `http://localhost:${port}/uploads/${uniqueFilename}`;

    return {
      url,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }
}
