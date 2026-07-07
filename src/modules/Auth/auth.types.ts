export interface jwtPayload {
    sub: string;
    email: string;
    role: string;
    iat?: number;
    exp?: number;
    jti?: string;
}
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}
export interface AuthTokens {
    accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
}
export interface LoginDto {
  email: string;
  password: string;
}
export interface AuthResult {
  user: SafeUser;
  tokens: AuthTokens;
}
export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  tokens: number;
}
export enum UserRole {
  ADMIN = "admin",
  USER  = "user",
  OPERATOR = "operator",
}
 export const COOKIE_NAMES = {
  ACCESS_TOKEN:  "access_token",
  REFRESH_TOKEN: "refresh_token",
} as const;
