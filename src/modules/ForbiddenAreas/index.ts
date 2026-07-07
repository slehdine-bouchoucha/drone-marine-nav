import { ForbiddenAreaController } from "#modules/ForbiddenAreas/forbidden-area.controller.js";
import { ForbiddenAreaRepository } from "#modules/ForbiddenAreas/forbidden-area.repository.js";
import { createForbiddenAreaRouter } from "#modules/ForbiddenAreas/forbidden-area.router.js";
import { ForbiddenAreaService } from "#modules/ForbiddenAreas/forbidden-area.service.js";

const repo       = new ForbiddenAreaRepository();
const service    = new ForbiddenAreaService(repo);
const controller = new ForbiddenAreaController(service);

export const forbiddenAreaRouter = createForbiddenAreaRouter(controller);

export { ForbiddenArea } from "./forbidden-area.model.js";
export {
  ForbiddenAreaRepository,
  forbiddenAreaRepository,
} from "./forbidden-area.repository.js";
export { ForbiddenAreaService } from "./forbidden-area.service.js";
export * from "./forbidden-area.types.js";
