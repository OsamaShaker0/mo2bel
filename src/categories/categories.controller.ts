import { Controller, Get, Param, ParseUUIDPipe } from "@nestjs/common";
import { CategoriesService } from "./categories.service";
import { isPublic } from "../common/decorators/public.decorators";

@isPublic()
@Controller("categories")
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  find() {
    return this.categories.findAll();
  }
  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.categories.getOrFail(id);
  }

 
}
