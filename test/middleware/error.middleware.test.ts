import { describe, expect, it, jest } from "@jest/globals";
import { NextFunction, Request, Response } from "express";
import { BadRequestError } from "#shared/errors/app.errors.js";
import { errorMiddleware } from "#shared/middleware/error.middleware.js";

function createRes() {
  const res = {
    status: jest.fn().mockReturnThis(),
    json:   jest.fn(),
  };
  return res as unknown as Response & {
    status: jest.Mock;
    json:   jest.Mock;
  };
}

describe("errorMiddleware", () => {
  it("returns the correct status and body for AppError", () => {
    const err = new BadRequestError("Invalid input");
    const res = createRes();

    errorMiddleware(err, {} as Request, res, jest.fn() as NextFunction);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status:  "error",
      code:    "BAD_REQUEST",
      message: "Invalid input",
    });
  });

  it("returns 500 for unexpected errors", () => {
    const res = createRes();
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    errorMiddleware(
      new Error("Something broke"),
      {} as Request,
      res,
      jest.fn() as NextFunction,
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      status:  "error",
      code:    "INTERNAL_SERVER_ERROR",
      message: "Something went wrong",
    });

    consoleSpy.mockRestore();
  });
});
