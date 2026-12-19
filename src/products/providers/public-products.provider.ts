import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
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
    });
    if (!product) throw new NotFoundException("Product not found");
    return {
      ...this.helperProvider.toPublic(product),
      photos: product.photos,
    };
  }
}
