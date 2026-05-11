// Custom exception classes — Java Exception Handling equivalent in TypeScript
// Maps to: InvalidMarksException, DuplicateStudentException, StudentNotFoundException

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode: number = 400) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// Thrown when marks are outside valid range [0, maxMarks]
export class InvalidMarksException extends AppError {
  public readonly subjectName: string;
  public readonly invalidValue: number;

  constructor(subjectName: string, value: number, max: number = 100) {
    super(
      `Invalid marks for "${subjectName}": ${value}. Must be between 0 and ${max}.`,
      "INVALID_MARKS",
      422
    );
    this.subjectName = subjectName;
    this.invalidValue = value;
  }
}

// Thrown when registering a student whose roll number already exists
export class DuplicateStudentException extends AppError {
  public readonly rollNumber: string;

  constructor(rollNumber: string) {
    super(
      `Student with roll number "${rollNumber}" already exists. Duplicate entries are not permitted.`,
      "DUPLICATE_STUDENT",
      409
    );
    this.rollNumber = rollNumber;
  }
}

// Thrown when a student lookup fails — search by ID or roll number
export class StudentNotFoundException extends AppError {
  public readonly query: string;

  constructor(query: string) {
    super(
      `No student found for query: "${query}". Please verify the roll number or name.`,
      "STUDENT_NOT_FOUND",
      404
    );
    this.query = query;
  }
}

// Thrown when a required form field is missing or empty
export class ValidationException extends AppError {
  public readonly field: string;

  constructor(field: string, reason: string) {
    super(`Validation failed for "${field}": ${reason}`, "VALIDATION_ERROR", 422);
    this.field = field;
  }
}

// Thrown when a concurrent write lock cannot be acquired
export class ConcurrencyException extends AppError {
  constructor(resource: string) {
    super(
      `Concurrent access conflict on "${resource}". Another operation is in progress.`,
      "CONCURRENCY_CONFLICT",
      503
    );
  }
}

// Safely extracts a user-friendly message from any thrown value
export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "An unexpected error occurred.";
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
