import { Request, Response, NextFunction } from "express";
import { jwtPayload } from "#modules/Auth/auth.types.js";
import { PlanService } from "#modules/Plans/plan.service.js";
import {
  CreatePlanInput,
  ListPlansInput,
  PlanIdParam,
} from "#modules/Plans/plan.validators.js";
import { getValidated } from "#shared/middleware/validate.middleware.js";

export class PlanController {
  constructor(private readonly planService: PlanService) {}

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = getUserId(req);
      const dto = getValidated<CreatePlanInput>(req, "body");
      const plan = await this.planService.createPlan(userId, dto);
      res.status(201).json({ plan });
    } catch (err) {
      next(err);
    }
  };

  list = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = getUserId(req);
      const filters = getValidated<ListPlansInput>(req, "query");
      const plans = await this.planService.listOwnPlans(userId, filters);
      res.json({ plans });
    } catch (err) {
      next(err);
    }
  };

  cancel = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = getUserId(req);
      const { id } = getValidated<PlanIdParam>(req, "params");
      const plan = await this.planService.cancelPlan(id, userId);
      res.json({ plan });
    } catch (err) {
      next(err);
    }
  };
}

function getUserId(req: Request): string {
  const payload = req.user as jwtPayload;
  return payload.sub;
}
