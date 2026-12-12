import {
  Body,
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from "@nestjs/common";

import { CreateCategoryDto } from "./dtos/create-category.dto";
import { CategoriesService } from "./categories.service";
import { PatchCategoryDto } from "./dtos/patch-category";

@Controller("admin/categories")
export class AdminCategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.categories.createCategory(dto);
  }

  @Put(":id")
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: CreateCategoryDto,
  ) {
    return await this.categories.putCategory(id, dto);
  }

  @Patch(":id")
  async patch(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: PatchCategoryDto,
  ) {
    return await this.categories.patchCategory(id, dto);
  }

  @Delete(":id")
  async remove(@Param("id", ParseUUIDPipe) id: string) {
    return await this.categories.deleteCategory(id);
  }
}
