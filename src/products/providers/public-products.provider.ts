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

  async getLowProductInCategory(categoryId: string) {
    const product = await this.products.findOne({
      where: {
        categoryId,
        status: ProductStatus.Approved,
        available: true,
      },
      order: {
        price: "ASC",
      },
    });

    if (!product) {
      return null;
    }

    return this.helperProvider.toPublic(product);
  }

  async getMiddleProductInCategory(categoryId: string) {
    const where = {
      categoryId,
      status: ProductStatus.Approved,
      available: true,
    };

    const total = await this.products.count({ where });

    if (total === 0) return null;

    const middleIndex = Math.floor(total / 2);

    const [product] = await this.products.find({
      where,
      order: {
        price: "ASC",
        id: "ASC",
      },
      skip: middleIndex,
      take: 1,
    });

    return product ? this.helperProvider.toPublic(product) : null;
  }

  
  async getHighProductInCategory(categoryId: string) {
    const product = await this.products.findOne({
      where: {
        categoryId,
        status: ProductStatus.Approved,
        available: true,
      },
      order: {
        price: "DESC",
      },
    });

    if (!product) {
      return null;
    }

    return this.helperProvider.toPublic(product);
  }
}
