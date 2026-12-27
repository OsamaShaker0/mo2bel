import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { User } from "../users/entities/user.entity";
import { ProductsService } from "./products.service";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";
import { AvailabilityDto } from "./dtos/availability-product.dto";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";
import { ProductFilesInterceptor } from "./upload.options";
import type {} from "multer";
@Controller("vendor/products")
export class VendorProductsController {
  constructor(private readonly products: ProductsService) {}
  @Roles(UserRole.Vendor)
  @Get()
  getAllProducts(@CurrentUser() vendor: User) {
    return this.products.getAllProductsByVendor(vendor.id);
  }
  @Roles(UserRole.Vendor)
  @Post()
  @UseInterceptors(ProductFilesInterceptor)
  create(
    @CurrentUser() user: User,
    @Body() dto: CreateProductDto,
    @UploadedFiles()
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    return this.products.createProductByVendor(user, dto, files);
  }

  @Roles(UserRole.Vendor)
  @Patch(":id")
  update(
    @CurrentUser() vendor: User,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.products.updateProductByVendor(vendor, id, dto);
  }
  @Roles(UserRole.Vendor)
  @Patch(":id/availability")
  availability(
    @CurrentUser() vendor: User,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AvailabilityDto,
  ) {
    return this.products.setAvailabilityByVendor(vendor, id, dto.available);
  }

  @Roles(UserRole.Vendor)
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteProduct(
    @CurrentUser() vendor: User,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.products.deleteProductByVendor(vendor, id);
  }
}
