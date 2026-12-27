import { Module } from "@nestjs/common";
import { PlanService } from "./plan.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Plan } from "./entities/plan.entity";
import { PlanItem } from "./entities/plan-item.entity";
import { ProductsModule } from "../products/products.module";
import { PlansController } from "./plan.controller";
import { Product } from "../products/entities/product.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Plan, PlanItem, Product]),
    ProductsModule,
  ],
  providers: [PlanService],
  controllers: [PlansController],
})
export class PlanModule {}
