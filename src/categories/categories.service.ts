import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProductStatus } from "../common/enums";
import { Category } from "./category.entity";
import { Product } from "../products/product.entity";
import { CreateCategoryDto } from "./dtos/create-category.dto";
import StreamTransport from "nodemailer/lib/stream-transport";
import { PatchCategoryDto } from "./dtos/patch-category";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private readonly repo: Repository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll() {
    return this.repo.find({});
  }

  async getOrFail(id: string) {
    const category = await this.repo.findOne({ where: { id, isActive: true } });
    if (!category) throw new NotFoundException("Category not found");
    return category;
  }
  async createCategory(dto: CreateCategoryDto) {
    let category = await this.repo.find({ where: { slug: dto.slug } });
    if (category) {
      throw new BadRequestException("Category is exist");
    }
    return await this.repo.save(dto);
  }
  async patchCategory(id: string, dto: PatchCategoryDto) {
    const category = await this.getOrFail(id);

    Object.assign(category, dto);

    return await this.repo.save(category);
  }
  async putCategory(id: string, dto: CreateCategoryDto) {
    await this.getOrFail(id);
    return await this.repo.update(id, dto);
  }

  async deleteCategory(id: string) {
    await this.repo.update(id, { isActive: false });
  }

  async priceRange(categoryId: string) {
    await this.getOrFail(categoryId);

    const products = await this.productRepository.find({
      select: {
        price: true,
      },
      where: {
        category: { id: categoryId },
        status: ProductStatus.Approved,
        available: true,
      },
      order: {
        price: "ASC",
      },
    });

    const prices = products.map((product) => Number(product.price));

    const count = prices.length;

    if (count === 0) {
      return {
        count: 0,
        min: null,
        median: null,
        max: null,
      };
    }

    const middle = Math.floor(count / 2);

    const median =
      count % 2 === 0
        ? (prices[middle - 1] + prices[middle]) / 2
        : prices[middle];

    return {
      count,
      min: prices[0],
      median,
      max: prices[count - 1],
    };
  }
}
