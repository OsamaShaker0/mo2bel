import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";

import { Plan } from "./entities/plan.entity";
import { PlanItem } from "./entities/plan-item.entity";
import { CreatePlanItemDto } from "./dtos/create-plan-item.dto";
import { ProductsService } from "../products/products.service";
import { CreateBudgetsDto } from "./dtos/create-budgets.dto";
import { EmailContent } from "../common/interfaces/email.interface";
import { mailService } from "../mail/mail.service";
import { ConfigService } from "@nestjs/config";
import { Product } from "../products/entities/product.entity";
import { UsersService } from "../users/users.service";
import { TierProduct } from "../common/interfaces/tier-product.interface";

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

    private readonly configService: ConfigService,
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
      productName: product.name,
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
    const tierProducts = await this.productService.getTierProducts(
      dto.categoryIds,
    );

    const slots = new Map<
      string,
      {
        economy?: TierProduct["product"];
        median?: TierProduct["product"];
        high?: TierProduct["product"];
      }
    >();

    dto.categoryIds.forEach((categoryId) => slots.set(categoryId, {}));

    for (const entry of tierProducts) {
      const slot = slots.get(entry.categoryId);

      if (!slot) continue;

      slot[entry.tier] = entry.product;
    }

    const rows = dto.categoryIds.map((categoryId) => ({
      categoryId,
      ...(slots.get(categoryId) ?? {}),
    }));

    const tiers = ["economy", "median", "high"] as const;

    return {
      packages: tiers.map((tier) => {
        const items = rows.map((r) => {
          const product = r[tier] ?? r.economy ?? r.median ?? r.high;

          if (!product) {
            throw new NotFoundException(
              `No products found for category ${r.categoryId}`,
            );
          }

          return {
            categoryId: r.categoryId,
            product,
          };
        });

        return {
          tier,
          total: items.reduce((sum, item) => sum + item.product.price, 0),
          items,
        };
      }),

      missingCategoryIds: rows
        .filter((r) => !r.economy || !r.median || !r.high)
        .map((r) => r.categoryId),
    };
  }

  public async sendPlan(
    userId?: string,
    guestId?: string,
    guestEmail?: string,
  ) {
    if (!userId && !guestId) {
      throw new BadRequestException("User Email Or Guest Email Is Required");
    }

    let userEmail: string | undefined;
    if (userId) {
      const user = await this.userService.findById(userId);
      if (!user) {
        throw new BadRequestException("Wrong Credential");
      }
      userEmail = user.email;
    } else if (!guestEmail) {
      throw new BadRequestException("Guest Email Is Required");
    }

    const content: EmailContent = {
      from: this.configService.getOrThrow("mail.user"),
      to: (userEmail ?? guestEmail)!,
    };

    await this.mailService.sendPlanEmail(
      this.planRepo,
      this.product,
      content,
      userId,
      guestId,
    );

    return { message: "Plan sent successfully" };
  }
}
