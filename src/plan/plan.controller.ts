import {
  Controller,
  Post,
  Delete,
  Body,
  Param,
  Headers,
  Get,
} from "@nestjs/common";

import { PlanService } from "./plan.service";
import { CreatePlanItemDto } from "./dtos/create-plan-item.dto";
import { OptionalAuth } from "../common/decorators/optional-auth.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Payload } from "../auth/providers/tokens.provider";

@Controller("plans")
export class PlansController {
  constructor(private readonly planService: PlanService) {}
  @Get("my-plan")
  @OptionalAuth()
  getCurrentUserPlan(
    @CurrentUser() user: Payload | null,
    @Headers("x-guest-id") guestId?: string,
  ) {
    return this.planService.getMyPlan(user?.id, guestId);
  }

  @Post("items")
  @OptionalAuth()
  addItemToPlan(
    @Body() dto: CreatePlanItemDto,
    @CurrentUser() user: Payload | null,
    @Headers("x-guest-id") guestId?: string,
  ) {
    return this.planService.addItemToPlan(dto, user?.id, guestId);
  }

  @Delete("items/:itemId")
  @OptionalAuth()
  removeItemFromPlan(
    @Param("itemId") itemId: string,
    @CurrentUser() user: Payload | null,
    @Headers("x-guest-id") guestId?: string,
  ) {
    return this.planService.removeItemFromPlan(itemId, user?.id, guestId);
  }

  @Delete()
  @OptionalAuth()
  deletePlan(
    @CurrentUser() user: Payload | null,
    @Headers("x-guest-id") guestId?: string,
  ) {
    return this.planService.deletePlan(user?.id, guestId);
  }
}
