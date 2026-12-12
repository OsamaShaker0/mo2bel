import { IsEnum, IsNotEmpty } from "class-validator";
import { UserStatus } from "../../common/enums/user-status.enum";
export class UpdateStatusDto {
  @IsNotEmpty()
  @IsEnum(UserStatus)
  status: UserStatus;
}
