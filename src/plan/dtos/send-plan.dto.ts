import { IsEmail, IsOptional } from "class-validator";

export class SendPlanDto {
  @IsOptional()
  @IsEmail()
  guestEmail?: string;
}
