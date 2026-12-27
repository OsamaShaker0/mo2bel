import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { randomBytes } from "crypto";
import { UserRole } from "../../common/enums/user-role.enum";
export interface Payload {
  id: string;
  email: string;
  role: UserRole;
}
@Injectable()
export class TokensProvider {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  public async signAccessToken(payload: Payload) {
    return await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow("jwt.secret"),
      expiresIn: this.configService.getOrThrow("jwt.expiresIn"),
    });
  }

  public async signRefreshToken(userId: string) {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return {
      token: `${userId}.${token}`,
      expiresAt,
    };
  }
  public async createHashToken() {
    const token = randomBytes(32).toString("hex");
    return token;
  }

  public async forgetPasswordToken() {
    const token = randomBytes(32).toString("hex");
    return token;
  }

  public async createTokens(payload: Payload) {
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccessToken(payload),
      this.signRefreshToken(payload.id),
    ]);
    const { token, expiresAt } = refreshToken;
    return {
      accessToken,
      refreshToken: token,
      expiresAt: expiresAt,
    };
  }

  public async decodeAccessToken(token: string) {
    const payload: Payload = await this.jwtService.verify(token);
    return payload;
  }
}
