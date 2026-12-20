import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Product } from "../entities/product.entity";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { User } from "../../users/entities/user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class HelperProducts {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
  ) {}

  public async getOrFail(id: string) {
    const product = await this.products.findOne({ where: { id } });
    if (!product) throw new NotFoundException("Product not found");
    return product;
  }

  public async ownedBy(vendor: User, id: string) {
    const product = await this.getOrFail(id);
    if (product.vendorId !== vendor.id) throw new ForbiddenException();
    return product;
  }

  public sendBackToReview(product: Product) {
    product.status = ProductStatus.Pending;
    product.approvedBy = null;
    product.approvedAt = null;
    product.rejectionReason = null;
  }
  toPublic(product: Product) {
    return {
      id: product.id,
      categoryId: product.categoryId,
      name: product.name,
      description: product.description,
      price: product.price,
      available: product.available,
      mainImageUrl: product.mainImageUrl,
      governorate: product.governorate,
      specs: product.specs,
      sourceUrl: product.sourceUrl,
      priceUpdatedAt: product.priceUpdatedAt,
    };
  }
}

