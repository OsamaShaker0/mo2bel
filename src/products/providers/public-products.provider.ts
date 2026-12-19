import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { LessThanOrEqual, Repository } from "typeorm";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { Product } from "../entities/product.entity";
import { HelperProducts } from "./helper-products";

@Injectable()
export class PublicProductsProvider {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,

 
    private readonly helperProvider: HelperProducts,
  ) {}

  async getProducts() {
    const products = await this.products.find({
      where: { status: ProductStatus.Approved, available: true },
      order: { createdAt: "DESC" },
    });
    return products.map((p) => this.helperProvider.toPublic(p));
  }

  async getProductsByCategory(categoryId: string, maxPrice?: number) {
    const products = await this.products.find({
      where: {
        categoryId,
        status: ProductStatus.Approved,
        available: true,
        ...(maxPrice !== undefined ? { price: LessThanOrEqual(maxPrice) } : {}),
      },
      order: { price: "ASC" },
    });
    return products.map((p) => this.helperProvider.toPublic(p));
  }

  async getProduct(id: string) {
    const product = await this.products.findOne({
      where: { id, status: ProductStatus.Approved },
      relations: { photos: true },
    });
    if (!product) throw new NotFoundException("Product not found");
    return {
      ...this.helperProvider.toPublic(product),
      photos: product.photos?.images ?? [],
    };
  }
}
