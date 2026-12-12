import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { ProductSource } from "../../common/enums/product-source.enum";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { UpdateProductDto } from "../dtos/update-product.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Product } from "../entities/product.entity";
import { Repository } from "typeorm";
import { ProductPhoto } from "../entities/product-photo.entity";
import { HelperProducts } from "./helper-products";
import { User } from "../../users/entities/user.entity";
import { CreateProductDto } from "../dtos/create-product.dto";

@Injectable()
export class AdminProductsProvider {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(ProductPhoto)
    private readonly helperProvider: HelperProducts,
  ) {}

  async adminList(status?: ProductStatus) {
    const [items, total] = await this.products.findAndCount({
      where: status ? { status: status } : {},
      order: { createdAt: "ASC" },
    });
    return { items, total };
  }

  async markContacted(id: string, note?: string) {
    const product = await this.helperProvider.getOrFail(id);
    if (product.source !== ProductSource.Vendor) {
      throw new BadRequestException(
        "Only vendor products need a contact record",
      );
    }
    product.vendorContactedAt = new Date();
    if (note) product.adminNotes = note;
    return this.products.save(product);
  }

  async approve(admin: User, id: string) {
    const product = await this.helperProvider.getOrFail(id);
    if (product.source === ProductSource.Vendor && !product.vendorContactedAt) {
      throw new ConflictException(
        "Record contact with the vendor before approving",
      );
    }
    product.status = ProductStatus.Approved;
    product.approvedBy = admin.id;
    product.approvedAt = new Date();
    product.rejectionReason = null;
    return this.products.save(product);
  }

  async reject(admin: User, id: string, reason: string) {
    const product = await this.helperProvider.getOrFail(id);
    product.status = ProductStatus.Rejected;
    product.rejectionReason = reason;
    product.approvedBy = null;
    product.approvedAt = null;
    return this.products.save(product);
  }

  async adminCreate(admin: User, dto: CreateProductDto) {
    await this.helperProvider.getOrFail(dto.categoryId);
    return this.products.save(
      this.products.create({
        ...dto,
        description: dto.description ?? null,
        specs: dto.specs ?? {},
        vendorId: null,
        source: ProductSource.Admin,
        status: ProductStatus.Approved,
        approvedBy: admin.id,
        approvedAt: new Date(),
      }),
    );
  }

  async adminUpdate(id: string, dto: UpdateProductDto) {
    const product = await this.helperProvider.getOrFail(id);
    if (dto.categoryId !== undefined)
      await this.helperProvider.getOrFail(dto.categoryId);
    if (dto.price !== undefined && dto.price !== product.price)
      product.priceUpdatedAt = new Date();
    Object.assign(product, dto);
    return this.products.save(product);
  }

  async adminDelete(id: string) {
    await this.helperProvider.getOrFail(id);
    await this.products.delete(id);
    return { ok: true };
  }
}
