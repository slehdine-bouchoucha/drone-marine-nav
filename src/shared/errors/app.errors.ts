export class AppError extends Error {
    constructor(
        public readonly statusCode: number,
        public readonly message: string,
        
        public readonly code: string,
    ){
        super(message);
        this.name="AppError";
        Error.captureStackTrace(this, this.constructor);
    }

}
export class UnauthorizedError extends AppError {
  constructor(msg = "Unauthorized") {
    super(401, msg, "UNAUTHORIZED");
  }
}

export class ConflictError extends AppError {
  constructor(msg = "Conflict") {
    super(409, msg, "CONFLICT");
  }
}

export class NotFoundError extends AppError {
  constructor(msg = "Not found") {
    super(404, msg, "NOT_FOUND");
  }
}

export class BadRequestError extends AppError {
  constructor(msg = "Bad request") {
    super(400, msg, "BAD_REQUEST");
  }
}

export class ForbiddenError extends AppError {
  constructor(msg = "Forbidden") {
    super(403, msg, "FORBIDDEN");
  }
}