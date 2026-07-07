import { describe, expect, it, jest } from "@jest/globals";
import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { BadRequestError } from "#shared/errors/app.errors.js";
import { validate } from "#shared/middleware/validate.middleware.js";

function createReq(overrides: Partial<Request> = {}): Request {
  return {
    body:      {},
    query:     {},
    params:    {},
    validated: {},
    ...overrides,
  } as Request;
}

describe("validate middleware", () => {
  const schema = z.object({
    email: z.string().email("Invalid email format"),
  });

  it("passes valid body to next and stores it on req.validated", () => {
    const req = createReq({ body: { email: "user@test.com" } });
    const next = jest.fn() as NextFunction;

    validate(schema)(req, {} as Response, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.validated.body).toEqual({ email: "user@test.com" });
  });

  it("calls next with BadRequestError when validation fails", () => {
    const req = createReq({ body: { email: "not-an-email" } });
    const next = jest.fn() as NextFunction;

    validate(schema)(req, {} as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
    expect((next.mock.calls[0][0] as BadRequestError).statusCode).toBe(400);
  });
});
