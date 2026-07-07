import { Router } from "express";
import { ForbiddenAreaController } from "#modules/ForbiddenAreas/forbidden-area.controller.js";

export function createForbiddenAreaRouter(
  controller: ForbiddenAreaController,
): Router {
  const router = Router();

  // Public — no authentication required
  router.get("/", controller.list);

  return router;
}
