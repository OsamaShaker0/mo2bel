import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { CurrentUser } from "../common/actor";
import { User } from "../users/entities/user.entity";
import { ProductsService } from "./products.service";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";
import { AvailabilityDto } from "./dtos/availability-product.dto";
import { AddPhotoDto } from "./dtos/add-product-photo.dto";

@Controller("vendor/products")
export class VendorProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  getAllProducts(@CurrentUser() vendor: User) {
    return this.products.getAllProductsByVendor(vendor.id);
  }

  @Post()
  create(@CurrentUser() vendor: User, @Body() dto: CreateProductDto) {
    return this.products.createProductByVendor(vendor, dto);
  }

  @Patch(":id")
  update(
    @CurrentUser() vendor: User,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.products.updateProductByVendor(vendor, id, dto);
  }

  @Patch(":id/availability")
  availability(
    @CurrentUser() vendor: User,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AvailabilityDto,
  ) {
    return this.products.setAvailabilityByVendor(vendor, id, dto.available);
  }

  @Post(":id/photos")
  addPhoto(
    @CurrentUser() vendor: User,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AddPhotoDto,
  ) {
    return this.products.addPhotoByVendor(vendor, id, dto);
  }
}
