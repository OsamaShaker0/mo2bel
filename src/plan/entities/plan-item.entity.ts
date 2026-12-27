import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import { Plan } from "./plan.entity";

@Entity()
@Unique(["plan", "productId"])
export class PlanItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;
  @Column()
  productName: string
  @Column("uuid")
  productId: string;
  @Column({ type: "int" })
  currentPrice: number;
  @Column({ type: "text", nullable: true })
  notes?: string | null;
  @ManyToOne(() => Plan, (plan) => plan.planItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "planId" })
  plan: Plan;
  @Column()
  mainPhoto: string;
}
