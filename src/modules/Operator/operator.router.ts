import { Router } from "express";
import { UserRole } from "#modules/Auth/auth.types.js";
import { OperatorController } from "#modules/Operator/operator.controller.js";
import {
  createForbiddenAreaSchema,
  forbiddenAreaIdParamSchema,
  listRequestsSchema,
  patchRequestSchema,
  requestIdParamSchema,
  updateForbiddenAreaSchema,
} from "#modules/Operator/operator.validators.js";
import { authenticate, authorize } from "#shared/middleware/auth.middleware.js";
import { validate } from "#shared/middleware/validate.middleware.js";

export function createOperatorRouter(controller: OperatorController): Router {
  const router = Router();

  router.post(
    "/forbidden-areas",
    authenticate,
    authorize(UserRole.OPERATOR),
    validate(createForbiddenAreaSchema),
    controller.createForbiddenArea,
  );

  router.put(
    "/forbidden-areas/:id",
    authenticate,
    authorize(UserRole.OPERATOR),
    validate(forbiddenAreaIdParamSchema, "params"),
    validate(updateForbiddenAreaSchema),
    controller.updateForbiddenArea,
  );

  router.delete(
    "/forbidden-areas/:id",
    authenticate,
    authorize(UserRole.OPERATOR),
    validate(forbiddenAreaIdParamSchema, "params"),
    controller.deleteForbiddenArea,
  );

  router.get(
    "/requests",
    authenticate,
    authorize(UserRole.OPERATOR),
    validate(listRequestsSchema, "query"),
    controller.listRequests,
  );

  router.patch(
    "/requests/:id",
    authenticate,
    authorize(UserRole.OPERATOR),
    validate(requestIdParamSchema, "params"),
    validate(patchRequestSchema),
    controller.reviewRequest,
  );

  return router;
}
