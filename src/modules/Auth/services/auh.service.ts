import { AuthResult, LoginDto, SafeUser } from "../auth.types.js";
import { UnauthorizedError } from "#shared/errors/app.errors.js";
import bcrypt from "bcrypt";
import { jwtService } from "./jwt.service.js";
import { tokenRevocationStore } from "./TokenRevocation.store .js";

export class AuthService {
    constructor(private readonly userRepo: userRepository) {}
    
async login(dto:LoginDto):Promise<AuthResult & {accessToken:string ;refreshToken:string}> {
    const user = await this.userRepo.findByEmail(dto.email);
    if(!user) throw new UnauthorizedError("Invalid email or password");
       const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError("Invalid credentials");
     const { accessToken, refreshToken } = jwtService.generateTokenPair({
      sub:   user.id,
      email: user.email,
      role:  user.role,
    });
    return {
          user:   toSafeUser(user),
      tokens: {
        accessTokenExpiresAt:  expiresAt(15 * 60),
        refreshTokenExpiresAt: expiresAt(7 * 24 * 60 * 60),
      },
      accessToken,
      refreshToken,
    };
}

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    let payload;
    try {
      payload = jwtService.verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }
 
    // Rotation: revoke the used refresh token (prevent reuse)
    const alreadyRevoked = await tokenRevocationStore.isRevoked(payload.jti!);
    if (alreadyRevoked) throw new UnauthorizedError("Token already used");
 
    await tokenRevocationStore.revoke(payload.jti!, payload.exp!);
 
    const user = await this.userRepo.findById(payload.sub);
    if (!user) throw new UnauthorizedError("User not found");
 
    return jwtService.generateTokenPair({
      sub:   user.id,
      email: user.email,
      role:  user.role,
    });
  }

    async logout(accessToken: string, refreshToken: string): Promise<void> {
    // Revoke both tokens so they can't be replayed
    const [ap, rp] = [
      jwtService.decode(accessToken),
      jwtService.decode(refreshToken),
    ];
    if (ap?.jti) await tokenRevocationStore.revoke(ap.jti, ap.exp!);
    if (rp?.jti) await tokenRevocationStore.revoke(rp.jti, rp.exp!);
  }



}
//helpers 
 
function toSafeUser(user: any): SafeUser {
  // user.get({ plain: true }) strips all Sequelize internals
  // and returns only the raw data values
  const plain = user.get({ plain: true });
  
  return {
    id:        plain.id,
    name:      plain.name,
    email:     plain.email,
    role:      plain.role,
    tokens:    plain.tokens, 
    createdAt: plain.createdAt,
    // passwordHash intentionally excluded
  };
}
function expiresAt(seconds: number): Date {
  return new Date(Date.now() + seconds * 1000);
}
 

interface userRepository { 
      findByEmail(email: string): Promise<any | null>;
  findById(id: string): Promise<any | null>;
  create(data: any): Promise<any>;}