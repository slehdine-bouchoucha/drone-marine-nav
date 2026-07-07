import { Router } from "express";
import { UserRole } from "#modules/Auth/auth.types.js";
import { PlanController } from "#modules/Plans/plan.controller.js";
import {
  createPlanSchema,
  listPlansSchema,
  planIdParamSchema,
} from "#modules/Plans/plan.validators.js";
import { authenticate, authorize } from "#shared/middleware/auth.middleware.js";
import { requireTokenBalance } from "#shared/middleware/token-balance.middleware.js";
import { validate } from "#shared/middleware/validate.middleware.js";

export function createPlanRouter(controller: PlanController): Router {
  const router = Router();

  router.use(authenticate, authorize(UserRole.USER));

  router.post(
    "/",
    requireTokenBalance,
    validate(createPlanSchema),
    controller.create,
  );

  router.get("/", validate(listPlansSchema, "query"), controller.list);

  router.delete(
    "/:id",
    validate(planIdParamSchema, "params"),
    controller.cancel,
  );

  return router;
}
