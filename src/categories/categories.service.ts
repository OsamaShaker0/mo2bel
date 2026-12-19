import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateCategoryDto } from "./dtos/create-category.dto";
import { PatchCategoryDto } from "./dtos/patch-category";
import { Category } from "./entities/category.entity";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private readonly repo: Repository<Category>,
  ) {}

  async findAll() {
    return this.repo.find({ where: { isActive: true } });
  }
  async findAllForAdmin() {
    return this.repo.find({});
  }

  async getOrFail(id: string) {
    const category = await this.repo.findOne({ where: { id, isActive: true } });
    if (!category) throw new NotFoundException("Category not found");
    return category;
  }

   async getOrFailForAdmin(id: string) {
    const category = await this.repo.findOneBy({id})
    if (!category) throw new NotFoundException("Category not found");
    return category;
  } 
  async createCategory(dto: CreateCategoryDto) {
    let category = await this.repo.findOne({ where: { slug: dto.slug } });
    if (category) {
      throw new BadRequestException("Category is exist");
    }
    return await this.repo.save(dto);
  }
  async patchCategory(id: string, dto: PatchCategoryDto) {
    const category = await this.getOrFailForAdmin(id);

    Object.assign(category, dto);

    return await this.repo.save(category);
  }
  async putCategory(id: string, dto: CreateCategoryDto) {
    await this.getOrFailForAdmin(id);
    return await this.repo.update(id, dto);
  }

  async deleteCategory(id: string) {
    await this.repo.update(id, { isActive: false });
  }
}
