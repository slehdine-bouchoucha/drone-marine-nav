import { env } from "./env.js";
const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const authConfig = {
    jwt: {
        privateKey: env.JWT_PRIVATE_KEY.replace(/\\n/g, "\n"),
        publicKey: env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n"),
        accessTokenTTL: ACCESS_TTL_MS,
        refreshTokenTTL: REFRESH_TTL_MS,
    },  
    cookie: {
        secure: false ,
        secret: env.COOKIE_SECRET,
        httpOnly: true,
        sameSite: "strict" as const,
    },
} as const;