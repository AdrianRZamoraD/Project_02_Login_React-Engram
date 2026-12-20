/**
 * Result type for type-safe error handling.
 * Inspired by Rust's Result<T, E> pattern.
 */
export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E }

/**
 * Factory function for success results.
 */
export function success<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

/**
 * Factory function for error results.
 */
export function failure<E = Error>(error: E): Result<never, E> {
  return { ok: false, error };
}
