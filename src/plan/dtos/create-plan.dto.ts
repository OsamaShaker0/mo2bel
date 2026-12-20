import { Type } from "class-transformer";
import { IsArray, ValidateNested } from "class-validator";
import { CreatePlanItemDto } from "./create-plan-item.dto";

export class CreatePlanDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePlanItemDto)
  items: CreatePlanItemDto[];
}
