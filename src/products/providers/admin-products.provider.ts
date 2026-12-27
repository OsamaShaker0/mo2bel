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
import { HelperProducts } from "./helper-products";
import { User } from "../../users/entities/user.entity";
import { CreateProductDto } from "../dtos/create-product.dto";
import { CategoriesService } from "../../categories/categories.service";
import { CloudinaryService } from "../../common/cloudinary/cloudinary.service";

@Injectable()
export class AdminProductsProvider {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,

    private readonly helperProvider: HelperProducts,

    private readonly categories: CategoriesService,

    private readonly cloudinaryService: CloudinaryService,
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
    return await this.products.save(product);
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
    return await this.products.save(product);
  }

  async reject(admin: User, id: string, reason: string) {
    const product = await this.helperProvider.getOrFail(id);
    product.status = ProductStatus.Rejected;
    product.rejectionReason = reason;
    product.approvedBy = null;
    product.approvedAt = null;
    return await this.products.save(product);
  }
  async adminCreate(
    admin: User,
    dto: CreateProductDto,
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    const category = await this.categories.getOrFailForAdmin(dto.categoryId);

    const mainImage = files?.mainImage?.[0];

    if (!mainImage) {
      throw new BadRequestException("Main image is required");
    }
    const extraPhotos = files?.photos ?? [];

    const uploadedMainImage =
      await this.cloudinaryService.uploadFile(mainImage);

    const uploadedPhotos = await this.cloudinaryService.uploadMany(extraPhotos);

    const product = this.products.create({
      ...dto,
      category,
      categoryId: category.id,
      vendorId: null,
      source: ProductSource.Admin,
      status: ProductStatus.Approved,
      mainImageUrl: uploadedMainImage.secure_url,
      approvedBy: admin.id,
      approvedAt: new Date(),

      photos: {
        mainPhoto: uploadedMainImage.secure_url,
        images: uploadedPhotos.map((img) => img.secure_url),
      },
    });

    return this.products.save(product);
  }
  async adminCreateScraping(
    admin: User,
    dto: CreateProductDto,
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    const category = await this.categories.getOrFailForAdmin(dto.categoryId);

    const mainImage = files?.mainImage?.[0];

    if (!mainImage) {
      throw new BadRequestException("Main image is required");
    }
    const extraPhotos = files?.photos ?? [];

    const uploadedMainImage =
      await this.cloudinaryService.uploadFile(mainImage);

    const uploadedPhotos = await this.cloudinaryService.uploadMany(extraPhotos);
    const { productUrl, ...rest } = dto;
    if (!productUrl) {
      throw new BadRequestException("Scraped product must have url");
    }

    const product = this.products.create({
      ...rest,
      category,
      categoryId: category.id,
      vendorId: null,
      source: ProductSource.Scraped,
      status: ProductStatus.Approved,
      mainImageUrl: uploadedMainImage.secure_url,
      sourceUrl: productUrl,
      approvedBy: admin.id,
      approvedAt: new Date(),

      photos: {
        mainPhoto: uploadedMainImage.secure_url,
        images: uploadedPhotos.map((img) => img.secure_url),
      },
    });

    return this.products.save(product);
  }

  async adminUpdate(id: string, dto: UpdateProductDto) {
    const product = await this.helperProvider.getOrFail(id);
    if (dto.categoryId !== undefined)
      await this.categories.getOrFail(dto.categoryId);

    const rest: UpdateProductDto = { ...dto };
    delete rest.productUrl;

    if (dto.price !== undefined && dto.price !== product.price)
      product.priceUpdatedAt = new Date();

    Object.assign(product, rest);

    const productUrl = dto.productUrl;
    if (productUrl !== undefined) product.sourceUrl = productUrl;

    return await this.products.save(product);
  }

  async adminDelete(id: string) {
    await this.helperProvider.getOrFail(id);
    await this.products.delete(id);
    return { ok: true };
  }
}
