import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";

import { UsersService } from "../../users/users.service.js";
import { Payload } from "../providers/tokens.provider.js";
import { OPTIONAL_AUTH_KEY, PUBLIC } from "../../common/constants.js";
import { UserStatus } from "../../common/enums/user-status.enum.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);

    if (isPublic) return true;
    const optional = this.reflector.getAllAndOverride<boolean>(
      OPTIONAL_AUTH_KEY,
      [ctx.getHandler(), ctx.getClass()],
    );

    const header: string | undefined = req.headers["authorization"];

    const token = await this.extractToken(header);

    if (!token) {
      if (optional) return true;
      throw new UnauthorizedException();
    }

    try {
      const payload: Payload = await this.jwt.verifyAsync(token);

      const user = await this.users.findById(payload.id);

      if (!user || user.status === UserStatus.Suspended) {
        throw new UnauthorizedException();
      }

      req.user = user;

      return true;
    } catch {
      if (optional) return true;
      throw new UnauthorizedException();
    }
  }
  private async extractToken(header?: string) {
    const [type, token] = header?.split(" ") ?? [];

    if (type !== "Bearer" || !token) {
      throw new UnauthorizedException();
    }

    return token;
  }
}
