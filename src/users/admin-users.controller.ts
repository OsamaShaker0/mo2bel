import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
  Query,
} from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";

import { UsersService } from "./users.service";
import { UpdateStatusDto } from "./dtos/update-user-status.dto";
import { UpdateRoleDto } from "./dtos/update-role.dto";
import { UserRole } from "../common/enums/user-role.enum";
import { User } from "./entities/user.entity";


const SENSITIVE_FIELDS: (keyof User)[] = [
  "passwordHash",
  "VerifyEmailTokenHash",
  "resetPasswordTokenHash",
  "refreshTokenHash",
];

function toSafeUser(user: User): Record<string, unknown> {
  const safe: Record<string, unknown> = { ...user };
  for (const field of SENSITIVE_FIELDS) delete safe[field as string];
  return safe;
}

@Controller("admin/users")
@Roles(UserRole.Admin)
export class AdminUsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  async list(@Query("role") role?: UserRole) {
    const users = await this.users.list(role);
    return users.map(toSafeUser);
  }

  @Get(":id")
  async getUser(@Param("id", ParseUUIDPipe) id: string) {
    const user = await this.users.findById(id);
    return user ? toSafeUser(user) : null;
  }

  @Put(":id")
  async setStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return toSafeUser(await this.users.setStatus(id, dto.status));
  }

  @Put(":id/role")
  async setRole(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateRoleDto,
  ) {
    return toSafeUser(await this.users.changeRole(id, dto.role));
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteUser(@Param("id", ParseUUIDPipe) id: string) {
    return this.users.delete(id);
  }
}
