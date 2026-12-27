import { IsEnum, IsNotEmpty } from "class-validator";
import { UserRole } from "../../common/enums/user-role.enum";

export class UpdateRoleDto {
  @IsNotEmpty()
  @IsEnum(UserRole)
  role: UserRole;
}
