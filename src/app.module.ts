import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "./users/users.module";
import databaseConfig from "./config/database.config";
import { validationSchema } from "./config/validation.schema";
import { JwtModule } from "@nestjs/jwt";
import jwtConfig from "./config/jwt.config";
import { AuthGuard } from "./auth/guards/auth.guard";
import { RolesGuard } from "./auth/guards/roles.guard";
import { CloudinaryModule } from "./common/cloudinary/cloudinary.module";
import appConfig from "./config/app.config";
import mailConfig from "./config/mail.config";
import cloudinaryConfig from "./config/cloudinary.config";
import { AuthModule } from "./auth/auth.module";
import { CategoriesModule } from "./categories/categories.module";
import { ProductsModule } from "./products/products.module";
import { MailModule } from "./mail/mail.module";
import { PlanModule } from './plan/plan.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        databaseConfig,
        jwtConfig,
        mailConfig,
        cloudinaryConfig,
      ],
      envFilePath: ".env",
      validationSchema: validationSchema,
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>("jwt.secret"),
        signOptions: {
          expiresIn: config.getOrThrow<string>("jwt.expiresIn") ?? "7d",
        },
      }),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "postgres",
        host: config.getOrThrow<string>("database.host"),
        port: config.getOrThrow<number>("database.port"),
        username: config.getOrThrow<string>("database.username"),
        password: config.getOrThrow<string>("database.password"),
        database: config.getOrThrow<string>("database.name"),
        autoLoadEntities: config.getOrThrow<boolean>("database.autoLoad"),
        synchronize: config.getOrThrow<boolean>("database.synchronize"),
      }),
    }),
    AuthModule,
    CategoriesModule,
    ProductsModule,
    UsersModule,
    CloudinaryModule,
    MailModule,
    PlanModule
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
