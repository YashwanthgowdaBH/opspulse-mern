import { AppError } from '../utils/AppError.js';

/**
 * Creates Express middleware that validates req[source] against a Zod schema.
 * @param {import('zod').ZodTypeAny} schema - Zod schema to validate against.
 * @param {'body'|'query'|'params'} [source='body'] - Request property to validate.
 * @returns {Function}
 */
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, details));
    }

    req[source] = result.data;
    return next();
  };
}
