import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { User } from "../users/entities/user.entity";
import { CreateProductDto } from "./dtos/create-product.dto";
import { ProductsService } from "./products.service";
import { AdminListQuery } from "./dtos/admin-query-list.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";
import { ContactedDto } from "./dtos/contacted.dto";
import { RejectDto } from "./dtos/reject-prodect.dto";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";
import { ProductFilesInterceptor } from "./upload.options";
@Roles(UserRole.Admin)
@Controller("admin/products")
export class AdminProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query() q: AdminListQuery) {
    return this.products.getAllProductsForAdmin(q.status);
  }

  @Post()
  @UseInterceptors(ProductFilesInterceptor)
  create(
    @CurrentUser() admin: User,
    @Body() dto: CreateProductDto,
    @UploadedFiles()
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    return this.products.createForAdmin(admin, dto, files);
  }

  @Post("scraped")
  @UseInterceptors(ProductFilesInterceptor)
  createScraped(
    @CurrentUser() admin: User,
    @Body() dto: CreateProductDto,
    @UploadedFiles()
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    return this.products.createScrapedForAdmin(admin, dto, files);
  }

  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.products.updateForAdmin(id, dto);
  }

  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.products.deleteForAdmin(id);
  }

  @Post(":id/contacted")
  contacted(@Param("id", ParseUUIDPipe) id: string, @Body() dto: ContactedDto) {
    return this.products.markContactedForAdmin(id, dto.note);
  }

  @Post(":id/approve")
  approve(@CurrentUser() admin: User, @Param("id", ParseUUIDPipe) id: string) {
    return this.products.approveForAdmin(admin, id);
  }

  @Post(":id/reject")
  reject(
    @CurrentUser() admin: User,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: RejectDto,
  ) {
    return this.products.rejectForAdmin(admin, id, dto.reason);
  }
}
