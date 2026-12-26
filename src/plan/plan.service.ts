import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository  ,In} from "typeorm";

import { Plan } from "./entities/plan.entity";
import { PlanItem } from "./entities/plan-item.enitity";
import { CreatePlanItemDto } from "./dtos/create-plan-item.dto";
import { ProductsService } from "../products/products.service";
import { CreateBudgetsDto } from "./dtos/create-budgets.dto";
import { EmailContent } from "../common/interfaces/email.interface";
import { mailService } from "../mail/mail.service";
import { ConfigService } from "@nestjs/config";
import { Product } from "../products/entities/product.entity";
import { UsersService } from "../users/users.service";

@Injectable()
export class PlanService {
  constructor(
    @InjectRepository(Plan)
    private readonly planRepo: Repository<Plan>,

    @InjectRepository(PlanItem)
    private readonly planItemRepo: Repository<PlanItem>,

    @InjectRepository(Product)
    private readonly product: Repository<Product>,

    private readonly productService: ProductsService,

    private readonly mailService: mailService,

    private readonly userService: UsersService,

    private readonly configService:ConfigService

  ) {}

  async getMyPlan(userId?: string, guestId?: string) {
    if (!userId && !guestId) {
      throw new BadRequestException("Owner is required");
    }
    let plan = await this.planRepo.findOne({
      where: userId ? { userId } : { guestId },
      relations: { planItems: true },
    });
    if (!plan) {
      throw new NotFoundException("You Do not have plan yet");
    }
    return plan;
  }

  private async getOrCreatePlan(
    userId?: string,
    guestId?: string,
  ): Promise<Plan> {
    if (!userId && !guestId) {
      throw new BadRequestException("Owner is required");
    }

    let plan = await this.planRepo.findOne({
      where: userId ? { userId } : { guestId },
    });

    if (!plan) {
      plan = this.planRepo.create({
        userId: userId ?? null,
        guestId: userId ? null : guestId,
      });

      try {
        plan = await this.planRepo.save(plan);
      } catch (e) {
        if ((e as { code?: string }).code !== "23505") throw e;
        plan = await this.planRepo.findOneOrFail({
          where: userId ? { userId } : { guestId },
        });
      }
    }

    return plan;
  }

  async addItemToPlan(
    dto: CreatePlanItemDto,
    userId?: string,
    guestId?: string,
  ) {
    const plan = await this.getOrCreatePlan(userId, guestId);

    const product = await this.productService.getSingleProduct(dto.productId);

    if (!product.available) {
      throw new BadRequestException("Product is not available");
    }

    const exists = await this.planItemRepo.exists({
      where: { plan: { id: plan.id }, productId: product.id },
    });
    if (exists) {
      throw new ConflictException("Product is already in your plan");
    }

    const planItem = this.planItemRepo.create({
      productId: product.id,
      currentPrice: product.price,
      notes: dto.notes ?? null,
      mainPhoto: product.mainImageUrl,
      plan,
    });

    try {
      return await this.planItemRepo.save(planItem);
    } catch (e) {
      if ((e as { code?: string }).code === "23505") {
        throw new ConflictException("Product is already in your plan");
      }
      throw e;
    }
  }

  async removeItemFromPlan(itemId: string, userId?: string, guestId?: string) {
    if (!userId && !guestId) {
      throw new BadRequestException("Owner is required");
    }

    const planItem = await this.planItemRepo.findOne({
      where: {
        id: itemId,
        plan: userId ? { userId } : { guestId },
      },
    });

    if (!planItem) {
      throw new NotFoundException("Plan item not found");
    }

    await this.planItemRepo.remove(planItem);

    return {
      message: "Item removed from plan successfully",
    };
  }

  async deletePlan(userId?: string, guestId?: string) {
    if (!userId && !guestId) {
      throw new BadRequestException("Owner is required");
    }

    const plan = await this.planRepo.findOne({
      where: userId ? { userId } : { guestId },
    });

    if (!plan) {
      throw new NotFoundException("Plan not found");
    }

    await this.planRepo.remove(plan);

    return {
      message: "Plan deleted successfully",
    };
  }

  async getPackages(dto: CreateBudgetsDto) {
    const rows = await Promise.all(
      dto.categoryIds.map(async (categoryId) => {
        const [economy, median, high] = await Promise.all([
          this.productService.getLowProductPrice(categoryId),
          this.productService.getMiddleProductPrice(categoryId),
          this.productService.getHighProductPrice(categoryId),
        ]);
        return { categoryId, economy, median, high };
      }),
    );

    const covered = rows.filter((r) => r.economy && r.median && r.high);
    const tiers = ["economy", "median", "high"] as const;

    return {
      packages: tiers.map((tier) => {
        const items = covered.map((r) => ({
          categoryId: r.categoryId,
          product: r[tier]!,
        }));
        return {
          tier,
          total: items.reduce((sum, i) => sum + i.product.price, 0),
          items,
        };
      }),
      missingCategoryIds: rows
        .filter((r) => !r.economy)
        .map((r) => r.categoryId),
    };
  }
  public async sendPlan(userId?: string, guestId?: string,guestEmail?: string) {
    if (!userId && !guestId) {
    throw new BadRequestException('User Email Or Guest Email Is Required')
    }
    let userEmail
    if (userId) {
      const user = await this.userService.findById(userId)
      if (!user) {
        throw new BadRequestException('Wrong Credential')
      }
       userEmail = user.email
}
    let content: EmailContent = {
     from: this.configService.getOrThrow("mail.user"),
        to: userEmail ?? guestEmail!,
    }
    await this.mailService.sendPlanEmail(this.planRepo, this.product, content)
  }
}
