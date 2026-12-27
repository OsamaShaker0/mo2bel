import { Body, Controller, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dtos/register.dto";
import { LoginDto } from "./dtos/login.dto";
import { User } from "../users/entities/user.entity";
import { VerifyEmailDto } from "./dtos/verify-email.dto";
import { ForgetPasswordDto } from "./dtos/forget-password.dto";
import { ResetPasswordDto } from "./dtos/reset-password.dto";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { isPublic } from "../common/decorators/public.decorators";
import { RefreshTokenDto } from "./dtos/refresh-token.dto";

@Controller("auth")
@Throttle({ default: { limit: 10, ttl: 60_000 } })
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @isPublic()
  @Post("register")
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }
  @isPublic()
  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
  @isPublic()
  @Post("verify-email")
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.auth.verifyEmail(dto);
  }
  @Post("logout")
  logout(@CurrentUser() user: User) {
    return this.auth.logout(user);
  }
  @isPublic()
  @Post("forget-password")
  forgetPassword(@Body() dto: ForgetPasswordDto) {
    return this.auth.forgetPassword(dto);
  }
  @isPublic()
  @Post("reset-password")
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto);
  }
  @isPublic()
  @Post("generate-tokens")
  async generateTokens(@Body() dto: RefreshTokenDto) {
    return this.auth.createNewTokens(dto);
  }

  @isPublic()
  @Post("me")
  async getMe(@CurrentUser() user: User) {
    return this.auth.getLoginUser(user);
  }
}
