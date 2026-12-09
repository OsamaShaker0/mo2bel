import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { EmailContent } from "../common/interfaces/email.interface";

export class mailService {
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: this.configService.getOrThrow("email.user"),
        pass: this.configService.getOrThrow("email.pass"),
      },
    });
  }

  async sendEmail(content: EmailContent) {
    await this.transporter.sendMail({
      from: `${this.configService.getOrThrow('app.name')} <${content.from}>`,
      to: content.to,
      subject: content.subject,
      html: content.html,
    });
  }
  
}
