import { Request, Response, NextFunction } from "express";
import { ForbiddenAreaService } from "#modules/ForbiddenAreas/forbidden-area.service.js";

export class ForbiddenAreaController {
  constructor(private readonly service: ForbiddenAreaService) {}

  list = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const areas = await this.service.listAll();
      res.json({ areas });
    } catch (err) {
      next(err);
    }
  };
}
