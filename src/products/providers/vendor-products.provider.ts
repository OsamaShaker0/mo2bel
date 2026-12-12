import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ProductPhoto } from "../entities/product-photo.entity";
import { Product } from "../entities/product.entity";
import { Repository } from "typeorm";
import { CategoriesService } from "../../categories/categories.service";
import { User } from "../../users/entities/user.entity";
import { CreateProductDto } from "../dtos/create-product.dto";
import { ProductSource } from "../../common/enums/product-source.enum";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { UpdateProductDto } from "../dtos/update-product.dto";
import { AddPhotoDto } from "../dtos/add-product-photo.dto";
import { HelperProducts } from "./helper-products";

@Injectable()
export class VendorProductsProvider {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,

    @InjectRepository(ProductPhoto)
    private readonly photos: Repository<ProductPhoto>,

    private readonly helperProvider: HelperProducts,

    private readonly categories: CategoriesService,
  ) {}

  getAllVonderProducts(vendorId: string) {
    return this.products.find({
      where: { vendorId },
      order: { createdAt: "DESC" },
    });
  }

  async vendorCreateProduct(vendor: User, dto: CreateProductDto) {
    await this.categories.getOrFail(dto.categoryId);
    return this.products.save(
      this.products.create({
        ...dto,
        description: dto.description ?? null,
        specs: dto.specs ?? {},
        vendorId: vendor.id,
        source: ProductSource.Vendor,
        status: ProductStatus.Pending,
      }),
    );
  }

  async vendorUpdateProduct(vendor: User, id: string, dto: UpdateProductDto) {
    const product = await this.helperProvider.ownedBy(vendor, id);
    if (dto.categoryId !== undefined) {
      await this.helperProvider.getOrFail(dto.categoryId);
    }
    Object.assign(product, dto);
    this.helperProvider.sendBackToReview(product);
    await this.products.save(product);
  }

  async vendorSetAvailability(vendor: User, id: string, available: boolean) {
    const product = await this.helperProvider.ownedBy(vendor, id);
    product.available = available;
    return this.products.save(product);
  }

  async vendorAddPhoto(vendor: User, id: string, dto: AddPhotoDto) {
    const product = await this.helperProvider.ownedBy(vendor, id);
    const photo = await this.photos.save(
      this.photos.create({
        productId: id,
        url: dto.url,
        sortOrder: dto.sortOrder ?? 0,
      }),
    );
    this.helperProvider.sendBackToReview(product);
    await this.products.save(product);
    return photo;
  }
}
