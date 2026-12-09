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
  UseGuards,
} from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { UsersService } from "./users.service";
import { UpdateStatusDto } from "./dtos/update-user-status.dto";

@Controller("admin/users")
@UseGuards(AuthGuard, RolesGuard)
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
