import { RechargeUserDto } from "#modules/Admin/admin.types.js";
import { User } from "#modules/Users/user.model.js";
import { UserRepository } from "#modules/Users/user.repository.js";
import { UserService } from "#modules/Users/user.service.js";
import { SafeUser } from "#modules/Users/user.types.js";
import { NotFoundError } from "#shared/errors/app.errors.js";

export class AdminService {
  constructor(
    private readonly userService: UserService,
    private readonly userRepo: UserRepository,
  ) {}

  async rechargeUser(dto: RechargeUserDto): Promise<SafeUser> {
    return this.userService.rechargeTokens({
      email:  dto.email,
      tokens: dto.credit,
    });
  }

  async searchUserByEmail(email: string): Promise<SafeUser> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new NotFoundError(`User with email ${email} not found`);
    }
    return toSafeUser(user);
  }
}

function toSafeUser(user: User): SafeUser {
  return {
    id:        user.id,
    email:     user.email,
    role:      user.role,
    tokens:    user.tokens,
    createdAt: user.createdAt,
  };
}
