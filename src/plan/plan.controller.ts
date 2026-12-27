import {
  Controller,
  Post,
  Delete,
  Body,
  Param,
  Get,
  ParseUUIDPipe,
} from "@nestjs/common";

import { PlanService } from "./plan.service";
import { CreatePlanItemDto } from "./dtos/create-plan-item.dto";
import { OptionalAuth } from "../common/decorators/optional-auth.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Payload } from "../auth/providers/tokens.provider";
import { GuestId } from "../common/decorators/guest-id.decorator";
import { isPublic } from "../common/decorators/public.decorators";
import { CreateBudgetsDto } from "./dtos/create-budgets.dto";
import { SendPlanDto } from "./dtos/send-plan.dto";

@Controller("plans")
export class PlansController {
  constructor(private readonly planService: PlanService) {}
  @Get("my-plan")
  @OptionalAuth()
  getCurrentUserPlan(
    @CurrentUser() user: Payload | null,
    @GuestId() guestId?: string,
  ) {
    return this.planService.getMyPlan(user?.id, guestId);
  }

  @Post("packages")
  @isPublic()
  getPackages(@Body() dto: CreateBudgetsDto) {
    return this.planService.getPackages(dto);
  }

  @Post("items")
  @OptionalAuth()
  addItemToPlan(
    @Body() dto: CreatePlanItemDto,
    @CurrentUser() user: Payload | null,
    @GuestId() guestId?: string,
  ) {
    return this.planService.addItemToPlan(dto, user?.id, guestId);
  }

  @Delete("items/:itemId")
  @OptionalAuth()
  removeItemFromPlan(
    @Param("itemId", ParseUUIDPipe) itemId: string,
    @CurrentUser() user: Payload | null,
    @GuestId() guestId?: string,
  ) {
    return this.planService.removeItemFromPlan(itemId, user?.id, guestId);
  }

  @Delete()
  @OptionalAuth()
  deletePlan(@CurrentUser() user: Payload | null, @GuestId() guestId?: string) {
    return this.planService.deletePlan(user?.id, guestId);
  }
  @Post("send-plans")
  @OptionalAuth()
  sendPlan(
    @CurrentUser() user: Payload | null,
    @GuestId() guestId?: string,
    @Body() dto?: SendPlanDto,
  ) {
    return this.planService.sendPlan(user?.id, guestId, dto?.guestEmail);
  }
}
