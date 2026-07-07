import { AuthService } from "./services/auh.service.js";
import { Request, Response, NextFunction } from "express";
import { COOKIE_NAMES } from "./auth.types.js";
import { LoginInput } from "./auth.validators.js";
import { getValidated } from "#shared/middleware/validate.middleware.js";
import { cookieService } from "./services/Cookie.service.js";
import { SafeUser } from "./auth.types.js";

export class Authcontroller {
  constructor(private readonly authService: AuthService) {}

  login = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto = getValidated<LoginInput>(req, "body");
      const result = await this.authService.login(dto);
      cookieService.setAuthCookies(
        res,
        result.accessToken,
        result.refreshToken,
      );
      res.json({ user: result.user, tokens: result.tokens });
    } catch (err) {
      next(err);
    }
  };
  refresh = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const refreshToken = req.signedCookies?.[COOKIE_NAMES.REFRESH_TOKEN];
      if (!refreshToken) {
        res.status(401).json({ error: "No refresh token" });
        return;
      }
      const { accessToken, refreshToken: newRefresh } =
        await this.authService.refresh(refreshToken);
      cookieService.setAuthCookies(res, accessToken, newRefresh);
      res.json({ message: "Tokens refreshed" });
    } catch (err) {
      next(err);
    }
  };
  logout = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const accessToken = req.signedCookies?.[COOKIE_NAMES.ACCESS_TOKEN];
      const refreshToken = req.signedCookies?.[COOKIE_NAMES.REFRESH_TOKEN];
      if (accessToken || refreshToken) {
        await this.authService.logout(accessToken ?? "", refreshToken ?? "");
      }
      cookieService.clearAuthCookies(res);
      res.json({ message: "Logged out" });
    } catch (err) {
      next(err);
    }
  };
  // GET /api/auth/me
  me = (req: Request, res: Response): void => {
    res.json({ user: req.user });
  };
}
