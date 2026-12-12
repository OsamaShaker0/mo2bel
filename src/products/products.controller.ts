import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from "@nestjs/common";
import { ProductsService } from "./products.service";

@Controller()
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get("products/:id")
  getAllProducts() {
    return this.products.getProducts();
  }

  @Get("categories/:id/products")
  getProductsByCategory(@Param("id", ParseUUIDPipe) id: string) {
    return this.products.getProductsForPublic(id);
  }

  @Get("products/:id")
  getOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.products.getSingleProduct(id);
  }
}
