import { AppError } from './AppError';

export class BadRequestError extends AppError {
  constructor(message = 'Bad Request', details: any = null) {
    super(message, 400, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized', details: any = null) {
    super(message, 401, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', details: any = null) {
    super(message, 403, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource Not Found', details: any = null) {
    super(message, 404, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource Conflict', details: any = null) {
    super(message, 409, details);
  }
}

export class UnprocessableEntityError extends AppError {
  constructor(message = 'Unprocessable Entity', details: any = null) {
    super(message, 422, details);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too Many Requests', details: any = null) {
    super(message, 429, details);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'Internal Server Error', details: any = null) {
    super(message, 500, details, false);
  }
}
