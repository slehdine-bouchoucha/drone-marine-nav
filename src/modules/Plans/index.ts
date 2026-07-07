import { ForbiddenAreaRepository } from "#modules/ForbiddenAreas/forbidden-area.repository.js";
import { PlanController } from "#modules/Plans/plan.controller.js";
import { PlanRepository } from "#modules/Plans/plan.repository.js";
import { createPlanRouter } from "#modules/Plans/plan.router.js";
import { PlanService } from "#modules/Plans/plan.service.js";
import { UserRepository } from "#modules/Users/user.repository.js";
import { UserService } from "#modules/Users/user.service.js";

const planRepo           = new PlanRepository();
const forbiddenAreaRepo  = new ForbiddenAreaRepository();
const userService        = new UserService(new UserRepository());
const planService        = new PlanService(planRepo, forbiddenAreaRepo, userService);
const planController     = new PlanController(planService);

export const planRouter = createPlanRouter(planController);

export { NavigationPlan } from "./plan.model.js";
export { PlanService } from "./plan.service.js";
export * from "./plan.types.js";
