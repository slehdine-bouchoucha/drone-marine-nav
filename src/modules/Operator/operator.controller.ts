import { Request, Response, NextFunction } from "express";
import { OperatorService } from "#modules/Operator/operator.service.js";
import {
  CreateForbiddenAreaInput,
  ForbiddenAreaIdParam,
  ListRequestsInput,
  PatchRequestInput,
  RequestIdParam,
  UpdateForbiddenAreaInput,
} from "#modules/Operator/operator.validators.js";
import { getValidated } from "#shared/middleware/validate.middleware.js";

export class OperatorController {
  constructor(private readonly operatorService: OperatorService) {}

  createForbiddenArea = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto = getValidated<CreateForbiddenAreaInput>(req, "body");
      const area = await this.operatorService.createForbiddenArea(dto);
      res.status(201).json({ area });
    } catch (err) {
      next(err);
    }
  };

  updateForbiddenArea = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = getValidated<ForbiddenAreaIdParam>(req, "params");
      const dto = getValidated<UpdateForbiddenAreaInput>(req, "body");
      const area = await this.operatorService.updateForbiddenArea(id, dto);
      res.json({ area });
    } catch (err) {
      next(err);
    }
  };

  deleteForbiddenArea = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = getValidated<ForbiddenAreaIdParam>(req, "params");
      await this.operatorService.deleteForbiddenArea(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  listRequests = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const filters = getValidated<ListRequestsInput>(req, "query");
      const requests = await this.operatorService.listAllRequests(filters);
      res.json({ requests });
    } catch (err) {
      next(err);
    }
  };

  reviewRequest = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = getValidated<RequestIdParam>(req, "params");
      const dto = getValidated<PatchRequestInput>(req, "body");
      const request = await this.operatorService.reviewRequest(id, dto);
      res.json({ request });
    } catch (err) {
      next(err);
    }
  };
}
