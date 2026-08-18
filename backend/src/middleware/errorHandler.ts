import { Request, Response, NextFunction } from 'express';

/**
 * Centralized Express Error Handling Middleware.
 * Catches operational and uncaught errors, formatting clean JSON responses for clients.
 */
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('[API Error]:', err.message || err);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 400;

  res.status(statusCode).json({
    success: false,
    error: err.message || 'An unexpected error occurred during request processing.',
  });
}
