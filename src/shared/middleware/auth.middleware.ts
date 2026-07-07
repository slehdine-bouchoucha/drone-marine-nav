import { JwtPayload } from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { COOKIE_NAMES } from "#modules/Auth/auth.types.js";
import { jwtService } from "#modules/Auth/services/jwt.service.js";
import { tokenRevocationStore } from "#modules/Auth/services/TokenRevocation.store .js";
import { UserRole } from "#modules/Auth/auth.types.js";
import { UnauthorizedError , ForbiddenError } from "#shared/errors/app.errors.js";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.signedCookies?.[COOKIE_NAMES.ACCESS_TOKEN];
    if (!token) {
      next(new UnauthorizedError("No access token provided"));
      return;
    }
 
    const payload = jwtService.verifyAccessToken(token);
 
    if (payload.jti) {
      const revoked = await tokenRevocationStore.isRevoked(payload.jti);
      if (revoked) {
        next(new UnauthorizedError("Token has been revoked"));
        return;
      }
    }
 
    req.user = payload;
    next();
  } catch (err: any) {
    if (err.name === "TokenExpiredError") {
     next(new UnauthorizedError("Access token expired"));
      return;
    }
    next(new UnauthorizedError("Invalid access token"));
  }
  
}
export function authorize(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
     next(new UnauthorizedError("User not authenticated"));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ForbiddenError("User does not have the required role"));
      return;
    }
    next();
  };
}
 
 
