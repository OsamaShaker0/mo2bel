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
import { verifyEmailTemplate } from "../mail/templates/index.templates";
import { ConfigService } from "@nestjs/config";
import { ForgetPasswordDto } from "./dtos/forget-password.dto";
import { VerifyEmailDto } from "./dtos/verify-email.dto";
import { ResetPasswordDto } from "./dtos/reset-password.dto";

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
    if (await this.users.findByEmail(dto.email)) {
      throw new ConflictException("Invalid data");
    }
    const hashedPassword = await this.hashing.hash(dto.password);
    let verifyToken = await this.tokens.createHashToken();
    let hashedVerifyToken = await this.hashing.hash(verifyToken);
    const user = await this.users.create({
      name: dto.name,
      email: dto.email.toLowerCase(),
      phone: dto.phone ? dto.phone : null,
      password: hashedPassword,
      gender: dto.gender,
    });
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
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException("Wrong email or password");
    }
    if (user.isVerified === false)
      throw new UnauthorizedException("Account not  Verified ");
    if (user.status === UserStatus.Suspended)
      throw new UnauthorizedException("Account suspended");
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
    const user = await this.users.findByEmail(dto.email);
    if (!user) {
      return { msg: "check your email to reset Password" };
    }
    const token = await this.tokens.createHashToken();
    const hashedToken = await this.hashing.hash(token);
    user.resetPasswordTokenHash = hashedToken;
    await this.users.saveUser(user);
    const html = verifyEmailTemplate.replace("{{TOKEN}}", token);
    let emailContent: EmailContent = {
      from: this.config.getOrThrow("mail.user"),
      to: user.email,
      subject: "verify user email",
      html: html,
    };
    await this.mailService.sendEmail(emailContent);
    return { msg: "check your email to reset Password" };
  }

  public async verifyEmail(dto: VerifyEmailDto) {
    let user = await this.users.findByEmail(dto.email);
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
    await this.users.saveUser(user);
    return { msg: "email is Verified" };
  }
  async resetPassword(dto: ResetPasswordDto) {
    let user = await this.users.findByEmail(dto.email);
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
    await this.users.saveUser(user);
    return { meg: "password updated " };
  }
  
}
