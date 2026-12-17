/**
 * Wraps an async Express route handler so rejected promises forward to error middleware.
 * @param {Function} fn - Async Express handler (req, res, next).
 * @returns {Function}
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
