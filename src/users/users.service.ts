import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserRole, UserStatus } from "../common/enums";
import { User } from "./entities/user.entity";
import { CreateUserDto } from "./dtos/create-user.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  async findById(id: string) {
    return await this.repo.findOne({ where: { id } });
  }

  async findByEmail(email: string) {
    return await this.repo.findOne({ where: { email } });
  }

  async create(dto: CreateUserDto) {
    let user = await this.findByEmail(dto.email);
    if (user) {
      throw new BadRequestException("Invalid data");
    }
    user = this.repo.create(dto);
    return await this.repo.save(user);
  }

  async list(role?: UserRole) {
    return this.repo.find({
      where: role ? { role } : {},
      order: { createdAt: "DESC" },
    });
  }

  async setStatus(id: string, status: UserStatus) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException();
    user.status = status;
    return this.repo.save(user);
  }
  async changeRole(id: string, role: UserRole) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException();
    user.role = role;
    return this.repo.save(user);
  }
  async delete(id: string) {
    return await this.repo.delete(id);
  }
}
