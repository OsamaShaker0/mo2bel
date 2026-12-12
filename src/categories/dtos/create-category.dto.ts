import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
} from "class-validator";

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/)
  slug: string;
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
  @IsOptional()
  @IsBoolean()
  qtyEnabled?: boolean;
  @IsOptional()
  @IsBoolean()
  variesByRegion?: boolean;
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
