import { Request, Response, NextFunction } from "express";
import { jwtPayload } from "#modules/Auth/auth.types.js";
import { userRepository } from "#modules/Users/user.repository.js";
import { UnauthorizedError } from "#shared/errors/app.errors.js";

export async function requireTokenBalance(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = (req.user as jwtPayload | undefined)?.sub;
    if (!userId) {
      next(new UnauthorizedError("User not authenticated"));
      return;
    }

    const balance = await userRepository.getTokenBalance(userId);
    if (balance === null || balance <= 0) {
      next(new UnauthorizedError("Insufficient token balance"));
      return;
    }

    next();
  } catch (err) {
    next(err);
  }
}
