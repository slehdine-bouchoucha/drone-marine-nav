import { Response } from "express";
import { authConfig } from "#config/authConfig.js";
import { COOKIE_NAMES } from "../auth.types.js";


export class CookieService {
   public setAuthCookies(
        res: Response,
        accessToken: string,
        refreshToken: string,

    ): void {
        const base={
            httpOnly: true,
            secure: authConfig.cookie.secure,
            sameSite: authConfig.cookie.sameSite,
            signed: true,
            path: "/",
        }as const;
        res.cookie(COOKIE_NAMES.ACCESS_TOKEN, accessToken, {
            ...base,
            maxAge: authConfig.jwt.accessTokenTTL,
             
        });

          res.cookie(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, {
      ...base,
      maxAge: authConfig.jwt.refreshTokenTTL,
      // Refresh endpoint only — minimizes exposure surface
      path:   "/api/auth/refresh",
    });
  }
 
  clearAuthCookies(res: Response): void {
    res.clearCookie(COOKIE_NAMES.ACCESS_TOKEN,  { path: "/" });
    res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, { path: "/api/auth/refresh" });
  }

}
export const cookieService = new CookieService();
