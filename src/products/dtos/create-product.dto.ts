import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

import { Governorate } from "../../common/enums/governorates.enum";
import { Transform, Type } from "class-transformer";

export class CreateProductDto {
  @IsNotEmpty()
  @IsUUID()
  categoryId: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Max(100_000_000)
  @Type(() => Number)
  price: number;

  @IsNotEmpty()
  @IsEnum(Governorate)
  governorate: Governorate;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value !== "string") return value;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  })
  @IsObject()
  specs?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  productUrL: string | null;
}
