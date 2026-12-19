import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { EmailContent } from "../common/interfaces/email.interface";
import { Injectable } from "@nestjs/common";
@Injectable()
export class mailService {
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: this.configService.getOrThrow("mail.user"),
        pass: this.configService.getOrThrow("mail.pass"),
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
