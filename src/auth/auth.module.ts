import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { HashingProvider } from "./providers/hashing.provider";
import { BcryptProvider } from "./providers/bcrypt.provider";
import { TokensProvider } from "./providers/tokens.provider";
import { MailModule } from "../mail/mail.module";

@Module({
  imports:[MailModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: HashingProvider, useClass: BcryptProvider },
    TokensProvider,
  ],
  exports: [],
})
export class AuthModule {}
