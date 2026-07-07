import { ExportController } from "#modules/Export/export.controller.js";
import { createExportRouter } from "#modules/Export/export.router.js";
import { ExportService } from "#modules/Export/export.service.js";
import { PlanService } from "#modules/Plans/plan.service.js";
import { PlanRepository } from "#modules/Plans/plan.repository.js";
import { ForbiddenAreaRepository } from "#modules/ForbiddenAreas/forbidden-area.repository.js";
import { UserRepository } from "#modules/Users/user.repository.js";
import { UserService } from "#modules/Users/user.service.js";

const planService     = new PlanService(
  new PlanRepository(),
  new ForbiddenAreaRepository(),
  new UserService(new UserRepository()),
);
const exportService   = new ExportService(planService);
const exportController = new ExportController(exportService);

export const exportRouter = createExportRouter(exportController);

export { ExportService } from "./export.service.js";
export * from "./export.types.js";
