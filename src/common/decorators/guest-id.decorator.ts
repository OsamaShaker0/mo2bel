import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from "@nestjs/common";
import { isUUID } from "class-validator";

export const GuestId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string | undefined => {
    const raw = ctx.switchToHttp().getRequest().headers["x-guest-id"];
    if (raw === undefined || raw === "") return undefined;
    if (typeof raw !== "string" || !isUUID(raw)) {
      throw new BadRequestException("X-Guest-Id must be a valid UUID");
    }
    return raw.toLowerCase();
  },
);
