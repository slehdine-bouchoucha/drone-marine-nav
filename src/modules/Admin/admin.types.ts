import { SafeUser } from "#modules/Users/user.types.js";

export interface RechargeUserDto {
  email:  string;
  credit: number;
}

export type { SafeUser };
