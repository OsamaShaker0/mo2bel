import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "./users/users.module";
import databaseConfig from "./config/database.config";
import { validationSchema } from "./config/validation.schema";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      envFilePath: ".env",
      validationSchema: validationSchema,
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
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
    UsersModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
