import { IsNumber, IsOptional, IsString, IsUUID, Min } from "class-validator";

export class CreatePlanItemDto {
  @IsUUID()
  productId: string;
  @IsOptional()
  @IsString()
  notes?: string;
}
