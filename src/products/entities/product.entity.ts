import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Governorate } from "../../common/enums/governorates.enum";
import { ProductSource } from "../../common/enums/product-source.enum";
import { ProductStatus } from "../../common/enums/product-status.enum";
import { ProductPhoto } from "./product-photo.entity";
import { Category } from "../../categories/entities/category.entity";
import { Exclude } from "class-transformer";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  categoryId: string;
  @ManyToOne(() => Category, (category) => category.products, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "categoryId" })
  category: Category;

  @Column({ type: "enum", enum: ProductSource })
  source: ProductSource;

  @Column("uuid", { nullable: true })
  vendorId: string | null;
  @Column()
  name: string;

  @Column({ type: "text", nullable: true })
  productUrl: string | null;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "int" })
  price: number;

  @Column({ type: "text" })
  mainImageUrl: string;

  @Column({ type: "enum", enum: Governorate })
  governorate: Governorate;

  @Column({ type: "jsonb", default: {} })
  specs: Record<string, unknown>;

  @Column({ default: true })
  available: boolean;

  @Column({
    type: "enum",
    enum: ProductStatus,
    default: ProductStatus.Pending,
  })
  status: ProductStatus;

  @Column({ type: "timestamptz", nullable: true })
  vendorContactedAt: Date | null;

  @Column({ type: "text", nullable: true })
  adminNotes: string | null;

  @Column("uuid", { nullable: true })
  approvedBy: string | null;

  @Column({ type: "timestamptz", nullable: true })
  approvedAt: Date | null;

  @Column({ type: "text", nullable: true })
  rejectionReason: string | null;

  @Column({ type: "text", nullable: true })
  sourceUrl: string | null;

  @Column({ type: "text", nullable: true })
  externalId: string | null;

  @Column({
    type: "timestamptz",
    default: () => "now()",
    nullable: true,
  })
  priceUpdatedAt: Date;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt: Date;

  @OneToOne(() => ProductPhoto, (photo) => photo.product, {
    cascade: ["insert"],
  })
  photos: ProductPhoto;
}
