import { Router } from "express";
import { UserRole } from "#modules/Auth/auth.types.js";
import { AdminController } from "#modules/Admin/admin.controller.js";
import {
  rechargeUserSchema,
  searchUserSchema,
} from "#modules/Admin/admin.validators.js";
import { authenticate, authorize } from "#shared/middleware/auth.middleware.js";
import { validate } from "#shared/middleware/validate.middleware.js";

export function createAdminRouter(controller: AdminController): Router {
  const router = Router();

  router.post(
    "/users/recharge",
    authenticate,
    authorize(UserRole.ADMIN),
    validate(rechargeUserSchema),
    controller.rechargeUser,
  );

  router.get(
    "/users/search",
    authenticate,
    authorize(UserRole.ADMIN),
    validate(searchUserSchema, "query"),
    controller.searchUserByEmail,
  );

  return router;
}
