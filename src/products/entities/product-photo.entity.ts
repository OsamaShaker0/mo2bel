import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./product.entity";

@Entity("product_photos")
export class ProductPhoto {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  productId: string;

  @OneToOne(() => Product, (product) => product.photos, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "productId" })
  product: Product;

  @Column({ type: "text" })
  mainPhoto: string;

  @Column({ type: "text", array: true, default: "{}" })
  images: string[];
}