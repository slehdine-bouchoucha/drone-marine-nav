import { Router } from "express";
import { UserRole } from "#modules/Auth/auth.types.js";
import { ExportController } from "#modules/Export/export.controller.js";
import { exportPlansSchema } from "#modules/Export/export.validators.js";
import { authenticate, authorize } from "#shared/middleware/auth.middleware.js";
import { validate } from "#shared/middleware/validate.middleware.js";

export function createExportRouter(controller: ExportController): Router {
  const router = Router();

  router.use(authenticate, authorize(UserRole.USER));

  router.get(
    "/export",
    validate(exportPlansSchema, "query"),
    controller.exportPlans,
  );

  return router;
}
