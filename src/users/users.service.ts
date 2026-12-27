import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "./entities/user.entity";
import { CreateUserDto } from "./dtos/create-user.dto";
import { UserRole } from "../common/enums/user-role.enum";
import { UserStatus } from "../common/enums/user-status.enum";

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
  async findByRefreshToken(token: string) {
    const user = await this.repo.findOne({
      where: { refreshTokenHash: token },
    });
    return user;
  }
  async create(dto: CreateUserDto, hash: string) {
    let user = await this.findByEmail(dto.email);
    if (user) {
      throw new BadRequestException("Invalid data");
    }

    user = this.repo.create({ ...dto, passwordHash: hash });
    try {
      return await this.repo.save(user);
    } catch (error) {
      if ((error as { code?: string }).code === "23505") {
        throw new ConflictException("Invalid data");
      }
      throw error;
    }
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
  async saveUser(user: User) {
    return await this.repo.save(user);
  }
  public async getMe(user: User) {
    return await this.repo.findOne({ where: { id: user.id } });
  }
}
