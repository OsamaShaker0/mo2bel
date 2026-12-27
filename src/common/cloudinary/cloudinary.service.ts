import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { Readable } from "node:stream";
import type {} from "multer";

@Injectable()
export class CloudinaryService {
  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.getOrThrow("cloudinary.cloudName"),
      api_key: this.configService.getOrThrow("cloudinary.apiKey"),
      api_secret: this.configService.getOrThrow("cloudinary.apiSecret"),
    });
  }

  uploadFile(
    file: Express.Multer.File,
    folder = "uploads",
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: "image" },
        (error, result) => {
          if (error || !result) {
            return reject(
              new BadRequestException(error?.message ?? "Upload failed"),
            );
          }

          resolve(result);
        },
      );

      Readable.from(file.buffer).pipe(stream);
    });
  }

  async uploadMany(files: Express.Multer.File[], folder = "uploads") {
    const uploaded: UploadApiResponse[] = [];
    for (const file of files) {
      uploaded.push(await this.uploadFile(file, folder));
    }
    return uploaded;
  }

  deleteFile(publicId: string) {
    return cloudinary.uploader.destroy(publicId);
  }
}
