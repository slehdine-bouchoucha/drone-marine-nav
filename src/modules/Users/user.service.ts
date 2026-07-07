import { UserRepository } from "#modules/Users/user.repository.js";
import { SafeUser, RechargeTokensDto } from "#modules/Users/user.types.js";
import { User, UserRole } from "#modules/Users/user.model.js";
import {
  UnauthorizedError,
  NotFoundError,
  BadRequestError,
} from "#shared/errors/app.errors.js";

// ─── User Service ─────────────────────────────────────────────────────────────
// Business logic for token operations and user lookups.

const PLAN_COST = 4.5; // tokens per navigation plan

export class UserService {
  constructor(private readonly userRepo: UserRepository) {}

  // ── Get user safely (no passwordHash) ───────────────────────────────────────
  async findById(id: string): Promise<SafeUser> {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError("User not found");
    return toSafeUser(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findByEmail(email);
  }

  // ── Token operations ────────────────────────────────────────────────────────

  // Called by NavigationPlanService before creating a plan
  async deductPlanCost(userId: string): Promise<void> {
    const balance = await this.userRepo.getTokenBalance(userId);

    if (balance === null) throw new NotFoundError("User not found");

    // Instructions: 401 when tokens are insufficient
    if (balance < PLAN_COST) {
      throw new UnauthorizedError(
        `Insufficient tokens. Required: ${PLAN_COST}, available: ${balance}`
      );
    }

    await this.userRepo.deductTokens(userId, PLAN_COST);
  }

  // Called by AdminService — recharge tokens for a user by email
  async rechargeTokens(dto: RechargeTokensDto): Promise<SafeUser> {
    if (dto.tokens <= 0) {
      throw new BadRequestError("Token amount must be greater than 0");
    }

    const user = await this.userRepo.findByEmail(dto.email);
    if (!user) throw new NotFoundError(`User with email ${dto.email} not found`);

    const updated = await this.userRepo.rechargeTokens(dto.email, dto.tokens);
    if (!updated) throw new NotFoundError("User not found after recharge");

    return toSafeUser(updated);
  }

  // ── Balance check (used by middleware) ──────────────────────────────────────
  async hasEnoughTokens(userId: string): Promise<boolean> {
    const balance = await this.userRepo.getTokenBalance(userId);
    if (balance === null) return false;
    return balance >= PLAN_COST;
  }
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function toSafeUser(user: User): SafeUser {
  return {
    id:        user.id,
    email:     user.email,
    role:      user.role,
    tokens:    user.tokens,
    createdAt: user.createdAt,
  };
}

export const userService = new UserService(new UserRepository());