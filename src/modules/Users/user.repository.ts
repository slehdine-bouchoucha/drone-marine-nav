import { User, UserRole } from "#modules/Users/user.model.js";
import { CreateUserDto } from "#modules/Users/user.types.js";


export class UserRepository {

  async findById(id: string): Promise<User | null> {
    return User.findByPk(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email } });
  }

  async create(dto: CreateUserDto): Promise<User> {
    return User.create(dto);
  }

  // ── Token operations ────────────────────────────────────────────────────────

  async deductTokens(id: string, amount: number): Promise<void> {
    await User.decrement("tokens", { by: amount, where: { id } });
  }

  async rechargeTokens(email: string, amount: number): Promise<User | null> {
    await User.increment("tokens", { by: amount, where: { email } });
    return this.findByEmail(email);
  }

  async getTokenBalance(id: string): Promise<number | null> {
    const user = await User.findByPk(id, { attributes: ["tokens"] });
    return user ? user.tokens : null;
  }
}

export const userRepository = new UserRepository();