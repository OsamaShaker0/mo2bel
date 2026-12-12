import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./product.entity";

@Entity("product_photos")
export class ProductPhoto {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  productId: string;

  @ManyToOne(() => Product, (product) => product.photos, {
    onDelete: "CASCADE",
  })
  @JoinColumn()
  product: Product;

  @Column()
  url: string;
}
