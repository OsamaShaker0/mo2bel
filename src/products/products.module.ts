import { forwardRef, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CategoriesModule } from "../categories/categories.module";
import { AdminProductsController } from "./admin-products.controller";
import { Product } from "./entities/product.entity";
import { ProductsController } from "./products.controller";
import { PublicProductsProvider } from "./providers/public-products.provider";
import { VendorProductsController } from "./vendor-products.controller";
import { AdminProductsProvider } from "./providers/admin-products.provider";
import { VendorProductsProvider } from "./providers/vendor-products.provider";
import { ProductPhoto } from "./entities/product-photo.entity";
import { ProductsService } from "./products.service";
import { HelperProducts } from "./providers/helper-products";

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, ProductPhoto]),
    forwardRef(() => CategoriesModule),
  ],
  controllers: [
    ProductsController,
    VendorProductsController,
    AdminProductsController,
  ],
  providers: [
    PublicProductsProvider,
    AdminProductsProvider,
    VendorProductsProvider,
    ProductsService,
    HelperProducts,
  ],
  exports: [PublicProductsProvider, ProductsService , TypeOrmModule],
})
export class ProductsModule {}
