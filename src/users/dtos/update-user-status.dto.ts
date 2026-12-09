import { IsEnum, IsNotEmpty } from "class-validator";
import { UserStatus } from "../../common/enums";

export class UpdateStatusDto {
  @IsNotEmpty()
  @IsEnum(UserStatus)
  status: UserStatus;
}
