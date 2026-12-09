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
import { UserRole } from "../common/enums/user-role.enum";

@Controller("admin/users")

@Roles(UserRole.Admin)
export class AdminUsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list(@Query("role") role?: UserRole) {
    return this.users.list(role);
  }
  @Get(":id")
  getUser(@Param("id", ParseUUIDPipe) id: string) {
    return this.users.findById(id);
  }

  @Put(":id")
  setStatus(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateStatusDto) {
    return this.users.setStatus(id, dto.status);
  }
  @Delete("id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteUser(@Param("id", ParseUUIDPipe) id: string) {
    return this.users.delete(id)
  }
}
