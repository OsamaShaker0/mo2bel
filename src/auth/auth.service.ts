import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { UsersService } from "../users/users.service";
import { RegisterDto } from "./dtos/register.dto";
import { HashingProvider } from "./providers/hashing.provider";
import { LoginDto } from "./dtos/login.dto";
import { Payload, TokensProvider } from "./providers/tokens.provider";
import { User } from "../users/entities/user.entity";
import { UserStatus } from "../common/enums/user-status.enum";
import { mailService } from "../mail/mail.service";
import { EmailContent } from "../common/interfaces/email.interface";
import {
  forgetPasswordTemplate,
  verifyEmailTemplate,
} from "../mail/templates/index.templates";
import { ConfigService } from "@nestjs/config";
import { ForgetPasswordDto } from "./dtos/forget-password.dto";
import { VerifyEmailDto } from "./dtos/verify-email.dto";
import { ResetPasswordDto } from "./dtos/reset-password.dto";
import { RefreshTokenDto } from "./dtos/refresh-token.dto";
import { isUUID } from "class-validator";
import { timeStamp } from "console";

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly tokens: TokensProvider,
    private readonly hashing: HashingProvider,
    private readonly mailService: mailService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    if (await this.users.findByEmail(dto.email.toLowerCase())) {
      throw new ConflictException("Invalid data");
    }
    const hashedPassword = await this.hashing.hash(dto.password);
    let verifyToken = await this.tokens.createHashToken();
    let hashedVerifyToken = await this.hashing.hash(verifyToken);
    let user: User;
    try {
      user = await this.users.create(
        {
          name: dto.name,
          email: dto.email.toLowerCase(),
          phone: dto.phone ? dto.phone : null,
          role: dto.role,
          gender: dto.gender,
          password: hashedPassword,
        },
        hashedPassword,
      );
    } catch (error) {
      if ((error as { code?: string }).code === "23505") {
        throw new ConflictException("Invalid data");
      }
      throw error;
    }
    user.VerifyEmailTokenHash = hashedVerifyToken;
    await this.users.saveUser(user);
    const html = verifyEmailTemplate.replace("{{TOKEN}}", verifyToken);
    let emailContent: EmailContent = {
      from: this.config.getOrThrow("mail.user"),
      to: user.email,
      subject: "verify user email",
      html: html,
    };
    await this.mailService.sendEmail(emailContent);
    return { msg: "check your email" };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email.toLowerCase());
    if (!user) {
      throw new UnauthorizedException("Wrong email or password");
    }
    if (user.isVerified === false)
      throw new UnauthorizedException("Account not  Verified ");
    if (user.status === UserStatus.Suspended)
      throw new UnauthorizedException("Account suspended");
    const isMatch = await this.hashing.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException("Wrong email or password");
    }
    const payload: Payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };
    let tokens = await this.tokens.createTokens(payload);
    let hashedToken = await this.hashing.hash(tokens.refreshToken);
    user.refreshTokenHash = hashedToken;
    user.refreshTokenExpire = tokens.expiresAt;
    await this.users.saveUser(user);
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }
  async logout(user: User) {
    user;
    user.refreshTokenExpire = null;
    user.refreshTokenHash = null;
    await this.users.saveUser(user);
    return { msg: "user logout" };
  }
  async forgetPassword(dto: ForgetPasswordDto) {
    const user = await this.users.findByEmail(dto.email.toLowerCase());
    if (!user) {
      return { msg: "check your email to reset Password" };
    }
    const token = await this.tokens.createHashToken();
    const hashedToken = await this.hashing.hash(token);
    user.resetPasswordTokenHash = hashedToken;
    await this.users.saveUser(user);
    const html = forgetPasswordTemplate.replace("{{TOKEN}}", token);
    let emailContent: EmailContent = {
      from: this.config.getOrThrow("mail.user"),
      to: user.email,
      subject: "reset user email",
      html: html,
    };
    await this.mailService.sendEmail(emailContent);
    return { msg: "check your email to reset Password" };
  }

  public async verifyEmail(dto: VerifyEmailDto) {
    let user = await this.users.findByEmail(dto.email.toLowerCase());
    if (!user || user.VerifyEmailTokenHash == null) {
      throw new BadRequestException("Invalid data");
    }
    const isMatch = await this.hashing.compare(
      dto.token,
      user.VerifyEmailTokenHash,
    );
    if (!isMatch) {
      throw new BadRequestException("Invalid data");
    }
    user.isVerified = true;
    user.status = UserStatus.Active;
    user.VerifyEmailTokenHash = null;
    await this.users.saveUser(user);
    return { msg: "email is Verified" };
  }
  async resetPassword(dto: ResetPasswordDto) {
    let user = await this.users.findByEmail(dto.email.toLowerCase());
    if (!user || user.resetPasswordTokenHash == null) {
      throw new BadRequestException("Invalid data");
    }
    const isMatch = await this.hashing.compare(
      dto.token,
      user.resetPasswordTokenHash,
    );
    if (!isMatch) {
      throw new BadRequestException("Invalid data");
    }
    user.passwordHash = await this.hashing.hash(dto.newPassword);
    user.resetPasswordTokenHash = null;
    user.refreshTokenHash = null;
    user.refreshTokenExpire = null;
    await this.users.saveUser(user);
    return { meg: "password updated " };
  }

  async createNewTokens(dto: RefreshTokenDto) {
    const [userId, token] = dto.refreshToken.split(".");

    if (!userId || !token || !isUUID(userId)) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const user = await this.users.findById(userId);

    if (!user || !user.refreshTokenHash || !user.refreshTokenExpire) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    if (user.status === UserStatus.Suspended || !user.isVerified) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const isMatch = await this.hashing.compare(
      dto.refreshToken,
      user.refreshTokenHash,
    );

    if (!isMatch) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    if (user.refreshTokenExpire <= new Date()) {
      throw new UnauthorizedException("Refresh token expired");
    }

    const newTokens = await this.tokens.createTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    user.refreshTokenHash = await this.hashing.hash(newTokens.refreshToken);

    user.refreshTokenExpire = newTokens.expiresAt;

    await this.users.saveUser(user);

    return {
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
    };
  }
  public async getLoginUser(user: User) {
    return await this.users.getMe(user);
  }
}
