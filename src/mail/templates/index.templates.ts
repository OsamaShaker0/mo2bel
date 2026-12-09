import { readFileSync } from "node:fs";
import { join } from "node:path";

export const verifyEmailTemplate = readFileSync(
  join(process.cwd(), "src/mail/templates/verify-email.html"),
  "utf-8",
);
export const forgetPasswordTemplate = readFileSync(
  join(process.cwd(), "src/mail/templates/forget-password.html"),
  "utf-8",
);
