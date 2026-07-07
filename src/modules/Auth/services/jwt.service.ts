import { jwtPayload, TokenPair } from "../auth.types.js";
import jwt from "jsonwebtoken";
import { authConfig } from "#config/authConfig.js";

export class JwtService {
    signAccessToken(payload: Omit<jwtPayload, 'iat' | 'exp' | 'jti'>): string {
        return jwt.sign(
            {...payload,jti: crypto.randomUUID()},
            authConfig.jwt.privateKey,
            {
                algorithm: "RS256",
                expiresIn: authConfig.jwt.accessTokenTTL / 1000,

            }
        )}
    
    signRefreshToken(payload: Omit<jwtPayload, 'iat' | 'exp' | 'jti'>): string {
        return jwt.sign(
            {...payload,jti: crypto.randomUUID()},
            authConfig.jwt.privateKey,
            {
                algorithm: "RS256",
                expiresIn: authConfig.jwt.refreshTokenTTL / 1000,
            }
        )
    
    }
   generateTokenPair(payload: Omit<jwtPayload, 'iat' | 'exp' | 'jti'>):TokenPair {
return {
        accessToken: this.signAccessToken(payload),
        refreshToken: this.signRefreshToken(payload),
    }
   }

   verifyAccessToken(token: string): jwtPayload {
    return jwt.verify(
        token,authConfig.jwt.publicKey, {  algorithms: ["RS256"] }) as jwtPayload;
    }
    
      verifyRefreshToken(token: string): jwtPayload {
    return jwt.verify(token, authConfig.jwt.publicKey, {
      algorithms: ["RS256"],
     
    }) as jwtPayload;
  }
   // ── Decode without verification (e.g. logging) ──────────────────────────────
  decode(token: string): jwtPayload | null {
    return jwt.decode(token) as jwtPayload | null;
  }

}
export const jwtService = new JwtService();

