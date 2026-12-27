import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { EmailContent } from "../common/interfaces/email.interface";
import { Injectable, NotFoundException } from "@nestjs/common";
import { Plan } from "../plan/entities/plan.entity";
import { In, Repository } from "typeorm";
import { Product } from "../products/entities/product.entity";

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value: unknown): string =>
  String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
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
  async sendPlanEmail(planRepo:Repository<Plan> , productRepo:Repository<Product>, content:EmailContent ,userId?: string , guestId?: string,  guestEamil?:string ) {

    const plan = await planRepo.findOne({
      where: userId ? { userId } : { guestId },
      relations: {
        planItems: true,
      },
    });

    if (!plan) {
      throw new NotFoundException("Plan not found");
    }

    const products = await productRepo.find({
      where: {
        id: In(plan.planItems.map((item) => item.productId)),
      },
    });

    const productsHtml = plan.planItems.map((item) => {
      const product = products.find(
        (p) => p.id === item.productId,
      );

      return `
        <p>
          ${escapeHtml(product?.name ?? "Unavailable product")}
          - ${Number(item.currentPrice)} EGP
        </p>
      `;
    }).join("");

    const total = plan.planItems.reduce(
      (sum, item) => sum + Number(item.currentPrice),
      0,
    );

    await this.sendEmail({
      from: `${this.configService.getOrThrow('app.name')} <${content.from}>`,
      to: content.to  ,
      subject: "Your Plans",
      html: `
        <h2>Your  Plan</h2>
        ${productsHtml}
        <h3>Total: ${total} EGP</h3>
      `,
    });
  }
}
