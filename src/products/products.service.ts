import { Injectable } from "@nestjs/common";
import { ProductStatus } from "../common/enums/product-status.enum";

import { AdminProductsProvider } from "./providers/admin-products.provider";
import { VendorProductsProvider } from "./providers/vendor-products.provider";
import { PublicProductsProvider } from "./providers/public-products.provider";
import { User } from "../users/entities/user.entity";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";

@Injectable()
export class ProductsService {
  constructor(
    private readonly adminProductsProvider: AdminProductsProvider,

    private readonly vendorProductsProvider: VendorProductsProvider,

    private readonly publicProductsProvider: PublicProductsProvider,
  ) {}

  public async getAllProductsForAdmin(ProductStatus?: ProductStatus) {
    return this.adminProductsProvider.adminList(ProductStatus);
  }

  public async markContactedForAdmin(id: string, note?: string) {
    return this.adminProductsProvider.markContacted(id, note);
  }

  public async approveForAdmin(admin: User, id: string) {
    return this.adminProductsProvider.approve(admin, id);
  }

  public async rejectForAdmin(admin: User, id: string, reason: string) {
    return this.adminProductsProvider.reject(admin, id, reason);
  }

  public async createForAdmin(
    admin: User,
    dto: CreateProductDto,
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    return this.adminProductsProvider.adminCreate(admin, dto, files);
  }

  public async createScrapedForAdmin(
    admin: User,
    dto: CreateProductDto,
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    return this.adminProductsProvider.adminCreateScraping(admin, dto, files);
  }

  public async updateForAdmin(id: string, dto: UpdateProductDto) {
    return this.adminProductsProvider.adminUpdate(id, dto);
  }

  public async deleteForAdmin(id: string) {
    return this.adminProductsProvider.adminDelete(id);
  }

  public async getAllProductsByVendor(vendorId: string) {
    return this.vendorProductsProvider.getAllVonderProducts(vendorId);
  }

  public async createProductByVendor(
    vendor: User,
    dto: CreateProductDto,
    files: {
      mainImage?: Express.Multer.File[];
      photos?: Express.Multer.File[];
    },
  ) {
    return this.vendorProductsProvider.vendorCreateProduct(vendor, dto, files);
  }

  public async updateProductByVendor(
    vendor: User,
    id: string,
    dto: UpdateProductDto,
  ) {
    return this.vendorProductsProvider.vendorUpdateProduct(vendor, id, dto);
  }

  public async setAvailabilityByVendor(
    vendor: User,
    id: string,
    available: boolean,
  ) {
    return this.vendorProductsProvider.vendorSetAvailability(
      vendor,
      id,
      available,
    );
  }

  public async getProductsForPublic(categoryId: string, maxPrice?: number) {
    return this.publicProductsProvider.getProductsByCategory(
      categoryId,
      maxPrice,
    );
  }

  public async getSingleProduct(productId: string) {
    return this.publicProductsProvider.getProduct(productId);
  }

  public async getProducts() {
    return this.publicProductsProvider.getProducts();
  }

  public async getLowProductPrice(categoryId: string) {
    return await this.publicProductsProvider.getLowProductInCategory(
      categoryId,
    );
  }
  public async getMiddleProductPrice(categoryId: string) {
    return await this.publicProductsProvider.getMiddleProductInCategory(
      categoryId,
    );
  }
  public async getHighProductPrice(categoryId: string) {
    return await this.publicProductsProvider.getHighProductInCategory(
      categoryId,
    );
  }
}
