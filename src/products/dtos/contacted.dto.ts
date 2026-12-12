import { IsOptional, IsString, MaxLength } from "class-validator";

export class ContactedDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  note?: string;
}
