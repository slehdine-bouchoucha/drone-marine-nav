import { Router } from "express";
import { Authcontroller } from "#modules/Auth/Auth.Controller.js";
import { loginSchema } from "#modules/Auth/auth.validators.js";
import { authenticate } from "#shared/middleware/auth.middleware.js";
import { validate } from "#shared/middleware/validate.middleware.js";


 
// ─── Auth Router ──────────────────────────────────────────────────────────────
 
export function createAuthRouter(controller: Authcontroller): Router {
  const router = Router();
 
  // Public
  router.post("/login", validate(loginSchema), controller.login);
  router.post("/refresh",  controller.refresh);  // refresh cookie path="/api/auth/refresh"
  router.post("/logout",   controller.logout);
 
  // Protected
  router.get("/me", authenticate, controller.me);
 
  return router;
}
 
