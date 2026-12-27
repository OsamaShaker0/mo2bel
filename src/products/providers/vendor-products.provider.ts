import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Product } from "../entities/product.entity";
import { Repository } from "typeorm";
import { CategoriesService } from "../../categories/categories.service";
import { User } from "../../users/entities/user.entity";
import { CreateProductDto } from "../dtos/create-product.dto";
import { ProductSource } from "../../common/enums/product-source.enum";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { UpdateProductDto } from "../dtos/update-product.dto";
import { HelperProducts } from "./helper-products";
import { CloudinaryService } from "../../common/cloudinary/cloudinary.service";

@Injectable()
export class VendorProductsProvider {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,

    private readonly helperProvider: HelperProducts,

    private readonly categories: CategoriesService,

    private readonly cloudinaryService: CloudinaryService,
  ) {}

  getAllVonderProducts(vendorId: string) {
    return this.products.find({
      where: { vendorId },
      order: { createdAt: "DESC" },
      select: [
        "id",
        "categoryId",
        "name",
        "description",
        "price",
        "available",
        "mainImageUrl",
        "governorate",
        "specs",
        "sourceUrl",
        "status",
        "rejectionReason",
        "vendorContactedAt",
        "priceUpdatedAt",
        "createdAt",
      ],
    });
  }

  async vendorCreateProduct(
    vendor: User,
    dto: CreateProductDto,
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    const category = await this.categories.getOrFail(dto.categoryId);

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
      vendorId: vendor.id,
      source: ProductSource.Vendor,
      status: ProductStatus.Pending,
      mainImageUrl: uploadedMainImage.secure_url,

      photos: {
        mainPhoto: uploadedMainImage.secure_url,
        images: uploadedPhotos.map((img) => img.secure_url),
      },
    });

    return this.products.save(product);
  }

  async vendorUpdateProduct(vendor: User, id: string, dto: UpdateProductDto) {
    const product = await this.helperProvider.ownedBy(vendor, id);
    if (dto.categoryId !== undefined) {
      await this.categories.getOrFail(dto.categoryId);
    }

    Object.assign(product, dto);
    this.helperProvider.sendBackToReview(product);
    await this.products.save(product);
  }

  async deleteProduct(vendor: User, id: string) {
    const product = await this.products.findOne({
      where: {
        id: id,
        vendorId: vendor.id,
      },
    });
    if (!product) {
      throw new NotFoundException("Can not find the product ");
    }
    await this.products.delete(id);
  }

  async vendorSetAvailability(vendor: User, id: string, available: boolean) {
    const product = await this.helperProvider.ownedBy(vendor, id);
    product.available = available;
    return this.products.save(product);
  }
}
