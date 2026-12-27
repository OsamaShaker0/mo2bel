import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Exclude } from "class-transformer";
import { UserRole } from "../../common/enums/user-role.enum";
import { UserStatus } from "../../common/enums/user-status.enum";
import { Gender } from "../../common/enums/gender.enum";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 256 })
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ type: "text", nullable: true })
  phone: string | null;
  @Exclude()
  @Column({ type: "text" })
  passwordHash: string;
  @Exclude()
  @Column({ type: "text", nullable: true })
  VerifyEmailTokenHash: string | null;
  @Column({ type: "boolean", default: false })
  isVerified: boolean;
  @Exclude()
  @Column({ type: "text", nullable: true, default: null })
  resetPasswordTokenHash: string | null;
  @Exclude()
  @Column({ type: "text", nullable: true, default: null })
  refreshTokenHash: string | null;
  @Column({ type: "timestamptz", nullable: true })
  refreshTokenExpire: Date | null;
  @Column({ type: "enum", enum: UserRole, default: UserRole.Customer })
  role: UserRole;
  @Column({
    type: "enum",
    enum: UserStatus,
    default: UserStatus.Pending,
  })
  status: UserStatus;
  @Column({ type: "enum", enum: Gender })
  gender: Gender;
  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;
  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;
}
