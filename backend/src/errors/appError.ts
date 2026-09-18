import type { ErrorCode } from "./error-codes.js";

export class AppError extends Error {
  statusCode: number;
  code: ErrorCode;
  detail: string | undefined;

  constructor(message: string, statusCode: number, code: ErrorCode, detail?: string) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.detail = detail;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}