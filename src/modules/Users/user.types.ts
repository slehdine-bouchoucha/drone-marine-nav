import { UserRole } from "#modules/Auth/auth.types.js";

export interface UserAttributes {
  id:           string;
  email:        string;
  passwordHash: string;
  role:         UserRole;
  tokens:       number;
  createdAt?:   Date;
  updatedAt?:   Date;
}

export interface SafeUser {
  id:        string;
  email:     string;
  role:      UserRole;
  tokens:    number;
  createdAt: Date;
}

export interface CreateUserDto {
  email:        string;
  passwordHash: string;
  role:         UserRole;
  tokens:       number;
}

export interface RechargeTokensDto {
  email:  string;
  tokens: number;
}