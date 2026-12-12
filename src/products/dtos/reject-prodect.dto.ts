import { Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class RejectDto {
  @IsString()
  @MaxLength(1000)
  reason: string;
}
