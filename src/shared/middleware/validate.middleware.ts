import { Request, Response, NextFunction } from "express";
import { z, ZodType } from "zod";
import { BadRequestError } from "#shared/errors/app.errors.js";

type RequestSource = "body" | "query" | "params";

declare global {
  namespace Express {
    interface Request {
      validated: Partial<Record<RequestSource, unknown>>;
    }
  }
}

export function validate(schema: ZodType, source: RequestSource = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => issue.message)
        .join(", ");
      next(new BadRequestError(message));
      return;
    }

    req.validated ??= {};
    req.validated[source] = result.data;
    next();
  };
}

export function getValidated<T>(req: Request, source: RequestSource): T {
  return req.validated[source] as T;
}

export { z };
