import { Module } from '@nestjs/common';
import { PlanService } from './plan.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Plan } from './entities/plan.entity';
import { PlanItem } from './entities/plan-item.enitity';
import { ProductsModule } from '../products/products.module';
import { PlansController } from './plan.controller';

@Module({
  imports:[TypeOrmModule.forFeature([Plan , PlanItem]) , ProductsModule],
  providers: [PlanService],
  controllers: [PlansController]
})
export class PlanModule {}
