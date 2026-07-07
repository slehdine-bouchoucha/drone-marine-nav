import { UserRepository } from "#modules/Users/user.repository.js";
import { Router } from "express";
import { Authcontroller } from "./Auth.Controller.js";
import { createAuthRouter } from "./auth.router.js";
import { AuthService } from "./services/auh.service.js";

// ── Wiring ────────────────────────────────────────────────────────────────────
const userRepo       = new UserRepository();
const authService    = new AuthService(userRepo);
const authController = new Authcontroller(authService);

// ── Public API of the auth module ─────────────────────────────────────────────
export const authRouter: Router = createAuthRouter(authController);
export { authenticate, authorize } from "#shared/middleware/auth.middleware.js";
export { loginSchema } from "./auth.validators.js";
export type { LoginInput } from "./auth.validators.js";
export * from "./auth.types.js";