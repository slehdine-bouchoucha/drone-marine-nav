import { Request, Response, NextFunction } from "express";
import { jwtPayload } from "#modules/Auth/auth.types.js";
import { ExportService } from "#modules/Export/export.service.js";
import { ExportPlansInput } from "#modules/Export/export.validators.js";
import { getValidated } from "#shared/middleware/validate.middleware.js";

export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  exportPlans = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = (req.user as jwtPayload).sub;
      const { format, ...filters } = getValidated<ExportPlansInput>(req, "query");

      const file = await this.exportService.exportUserPlans(
        userId,
        format,
        filters,
      );

      res.setHeader("Content-Type", file.contentType);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${file.filename}"`,
      );
      res.send(file.body);
    } catch (err) {
      next(err);
    }
  };
}
