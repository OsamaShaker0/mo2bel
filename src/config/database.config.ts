import { registerAs } from "@nestjs/config";

const toBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value.trim() === "") return fallback;
  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "1";
};

export default registerAs("database", () => ({
  port: Number(process.env.DATABASE_PORT ?? 5432),
  host: process.env.DATABASE_HOST,
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  name: process.env.DATABASE_NAME,
  autoLoad: toBoolean(process.env.DATABASE_AUTO_LOAD_ENTITIES, true),
  synchronize: toBoolean(process.env.DATABASE_SYNCHRONIZE, false),
}));
