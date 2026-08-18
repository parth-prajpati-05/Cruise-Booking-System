import crypto from 'crypto';

/**
 * Utility to generate unique, customer-facing booking reference codes.
 * Format: CRZ-YYYY-XXXXXX (e.g., CRZ-2026-X89K2P)
 */
export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CRZ-${year}-${randomChars}`;
}
