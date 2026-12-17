/**
 * Operational application error carrying an HTTP status code and optional details.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error description.
   * @param {number} [statusCode=500] - HTTP status code.
   * @param {unknown} [details=null] - Structured validation or context details.
   */
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}
