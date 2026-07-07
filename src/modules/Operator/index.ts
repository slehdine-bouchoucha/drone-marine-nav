import { ForbiddenAreaRepository } from "#modules/ForbiddenAreas/forbidden-area.repository.js";
import { OperatorController } from "#modules/Operator/operator.controller.js";
import { createOperatorRouter } from "#modules/Operator/operator.router.js";
import { OperatorService } from "#modules/Operator/operator.service.js";
import { RequestRepository } from "#modules/Operator/request.repository.js";

const requestRepo        = new RequestRepository();
const forbiddenAreaRepo  = new ForbiddenAreaRepository();
const operatorService    = new OperatorService(requestRepo, forbiddenAreaRepo);
const operatorController = new OperatorController(operatorService);

export const operatorRouter = createOperatorRouter(operatorController);

export { OperatorService } from "./operator.service.js";
export * from "./operator.types.js";
