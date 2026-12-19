import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from "@nestjs/common";

import { CreateCategoryDto } from "./dtos/create-category.dto";
import { CategoriesService } from "./categories.service";
import { PatchCategoryDto } from "./dtos/patch-category";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";

@Roles(UserRole.Admin)
@Controller("admin/categories")
export class AdminCategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  findAllForAdmin() {
    return this.categories.findAllForAdmin();
  }

  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.categories.createCategory(dto);
  }

  @Put(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: CreateCategoryDto,
  ) {
    return this.categories.putCategory(id, dto);
  }

  @Patch(":id")
  patch(@Param("id", ParseUUIDPipe) id: string, @Body() dto: PatchCategoryDto) {
    return this.categories.patchCategory(id, dto);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.categories.deleteCategory(id);
  }
}
