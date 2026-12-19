import { BadRequestException } from "@nestjs/common";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import type {} from "multer";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB per image
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

export const ProductFilesInterceptor = FileFieldsInterceptor(
  [
    { name: "mainImage", maxCount: 1 },
    { name: "photos", maxCount: 10 },
  ],
  {
    limits: { fileSize: MAX_FILE_SIZE, files: 11 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME.includes(file.mimetype)) {
        return cb(
          new BadRequestException("Only jpeg, png or webp images are allowed"),
          false,
        );
      }
      cb(null, true);
    },
  },
);
