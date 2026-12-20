import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { PlanItem } from "./plan-item.enitity";

@Entity()
export class Plan {
  @PrimaryGeneratedColumn("uuid")
  id: string;
  @Column("uuid", { nullable: true })
  userId: string | null;
  @Column("uuid", { nullable: true })
  guestId: string | null;
  @OneToMany(() => PlanItem, (planItem) => planItem.plan, {
    nullable: true,
    cascade: ["insert"],
  })
  planItems: PlanItem[];
}
