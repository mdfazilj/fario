/**
 * Fairo Authentication & Identity Validation Library
 * Enforces strict RFC compliance, international Unicode name support (including Tamil),
 * safe length bounds, control character rejection, and password policy.
 */

export interface ValidationResult<T = string> {
  valid: boolean;
  value: T;
  error?: string;
}

/**
 * Validates a full name according to international Unicode standards:
 * - Accepts Tamil (e.g. முகமது ஃபாசில்), accents (Anne-Marie, O'Connor), Chinese, Arabic, Cyrillic, etc.
 * - Trims leading & trailing whitespace.
 * - Enforces minimum 2 and maximum 100 characters.
 * - Rejects non-printable control characters (\u0000-\u001F, \u007F-\u009F).
 * - Rejects HTML / script injection markers (<, >, {, }).
 */
export function validateFullName(input: unknown): ValidationResult<string> {
  if (typeof input !== 'string') {
    return { valid: false, value: '', error: 'Full name is required.' };
  }

  const trimmed = input.trim();

  if (trimmed.length < 2) {
    return { valid: false, value: trimmed, error: 'Full name must be at least 2 characters long.' };
  }

  if (trimmed.length > 100) {
    return { valid: false, value: trimmed, error: 'Full name must not exceed 100 characters.' };
  }

  // Reject unprintable ASCII & Unicode control characters
  if (/[\u0000-\u001F\u007F-\u009F]/.test(trimmed)) {
    return { valid: false, value: trimmed, error: 'Full name contains invalid control characters.' };
  }

  // Reject markup injection characters
  if (/[<>{}]/.test(trimmed)) {
    return { valid: false, value: trimmed, error: 'Full name contains invalid characters.' };
  }

  return { valid: true, value: trimmed };
}

/**
 * Normalizes and validates email syntax according to RFC 5322 & length constraints.
 * - Normalizes to lowercase and trims whitespace.
 * - Enforces maximum RFC limit of 254 characters.
 * - Validates standard user@domain.tld structure.
 */
export function validateEmail(input: unknown): ValidationResult<string> {
  if (typeof input !== 'string') {
    return { valid: false, value: '', error: 'Email address is required.' };
  }

  const normalized = input.trim().toLowerCase();

  if (!normalized) {
    return { valid: false, value: '', error: 'Email address is required.' };
  }

  if (normalized.length > 254) {
    return { valid: false, value: normalized, error: 'Email address must not exceed 254 characters.' };
  }

  // Standard RFC-compliant email regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailRegex.test(normalized)) {
    return { valid: false, value: normalized, error: 'Please provide a valid email address.' };
  }

  return { valid: true, value: normalized };
}

/**
 * Validates password rules:
 * - Minimum 8 characters, maximum 128 characters (to prevent bcrypt DoS).
 * - Requires at least one letter and one number.
 * - Confirms matching confirmation password if provided.
 */
export function validatePassword(password: unknown, confirmPassword?: unknown): { valid: boolean; error?: string } {
  if (typeof password !== 'string' || !password) {
    return { valid: false, error: 'Password is required.' };
  }

  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }

  if (password.length > 128) {
    return { valid: false, error: 'Password must not exceed 128 characters.' };
  }

  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one letter and one number.' };
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match.' };
  }

  return { valid: true };
}
