import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from "@nestjs/common";
import { ProductsService } from "./products.service";
import { isPublic } from "../common/decorators/public.decorators";
@isPublic()
@Controller("")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get("products")
  getAllProducts() {
    return this.products.getProducts();
  }

  @Get("categories/:id/products")
  getProductsByCategory(
    @Param("id", ParseUUIDPipe) id: string,
    @Query("maxPrice", new ParseIntPipe({ optional: true })) maxPrice?: number,
  ) {
    return this.products.getProductsForPublic(id, maxPrice);
  }

  @Get("products/:id")
  getOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.products.getSingleProduct(id);
  }
}
