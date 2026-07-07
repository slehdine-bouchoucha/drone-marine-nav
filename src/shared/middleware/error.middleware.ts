import { Request, Response, NextFunction } from "express";
import { AppError } from "#shared/errors/app.errors.js";

export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // known operational error
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status:  "error",
      code:    err.code,
      message: err.message,
    });
    return;
  }

  // unknown/unexpected error — don't leak internals
  console.error("[Unhandled Error]", err);
  res.status(500).json({
    status:  "error",
    code:    "INTERNAL_SERVER_ERROR",
    message: "Something went wrong",
  });
}