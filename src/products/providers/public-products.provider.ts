import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProductPhoto } from "../entities/product-photo.entity";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { Product } from "../entities/product.entity";
import { HelperProducts } from "./helper-products";

@Injectable()
export class PublicProductsProvider {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,

    @InjectRepository(ProductPhoto)
    private readonly helperProvider: HelperProducts,
  ) {}

  async getProducts() {
    const products = await this.products.find({
      where: { status: ProductStatus.Approved },
    });
    return products;
  }

  async getProductsByCategory(categoryId: string) {
    const products = await this.products.find({
      where: { categoryId: categoryId, status: ProductStatus.Approved },
    });
    return products;
  }

  async getProduct(id: string) {
    const product = await this.products.findOne({
      where: { id, status: ProductStatus.Approved },
      relations: { photos: true },
      order: { name: "ASC" },
    });
    if (!product) throw new NotFoundException("Product not found");
    return {
      ...this.helperProvider.toPublic(product),
      photos: product.photos.map((p) => p.url),
    };
  }
}
