import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { LessThanOrEqual, Repository } from "typeorm";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { Product } from "../entities/product.entity";
import { HelperProducts } from "./helper-products";
import { TierProduct } from "../../common/interfaces/tier-product.interface";



const MAX_PUBLIC_LIST = 500;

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
      take: MAX_PUBLIC_LIST,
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
      take: MAX_PUBLIC_LIST,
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

async getTierProducts(categoryIds: string[]): Promise<TierProduct[]> {
  if (!categoryIds.length) return [];

  const rows: Array<Record<string, unknown>> =
    await this.products.query(
      `
        SELECT * FROM (
          SELECT
            p.*,
            row_number() OVER (
              PARTITION BY p."categoryId"
              ORDER BY p.price ASC, p.id ASC
            ) AS rn,
            count(*) OVER (
              PARTITION BY p."categoryId"
            ) AS cnt
          FROM products p
          WHERE p."categoryId" = ANY($1)
            AND p.status = 'approved'
            AND p.available = true
        ) ranked
        WHERE ranked.rn = 1
           OR ranked.rn = floor(ranked.cnt / 2) + 1
           OR ranked.rn = ranked.cnt
      `,
      [categoryIds],
    );

  const out: TierProduct[] = [];

  for (const row of rows) {
    const rank = Number(row.rn);
    const total = Number(row.cnt);

    const middleRank = Math.floor(total / 2) + 1;

    const product = this.helperProvider.toPublic(
      row as unknown as Product,
    );

    if (rank === 1) {
      out.push({
        categoryId: product.categoryId,
        tier: "economy",
        product,
      });
    }

    if (rank === middleRank) {
      out.push({
        categoryId: product.categoryId,
        tier: "median",
        product,
      });
    }

    if (rank === total) {
      out.push({
        categoryId: product.categoryId,
        tier: "high",
        product,
      });
    }
  }

  return out;
}

}
