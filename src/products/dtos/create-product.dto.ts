import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { Governorate } from "../../common/enums/governorates.enum";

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
  price: number;

  @IsUrl({ require_protocol: true })
  mainImageUrl: string;
  @IsNotEmpty()
  @IsEnum(Governorate)
  governorate: Governorate;

  @IsOptional()
  @IsObject()
  specs?: Record<string, unknown>;
}
