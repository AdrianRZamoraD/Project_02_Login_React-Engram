import { z } from 'zod';

/**
 * Login form schema with validation rules.
 * - Email: required, valid email format
 * - Password: required, min 8 chars
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().default(false),
});

/**
 * Inferred type from the login schema.
 */
export type LoginCredentials = z.infer<typeof loginSchema>;

/**
 * Validate login credentials.
 * Returns the validated data or throws a ZodError.
 */
export function validateLoginCredentials(
  data: unknown
): asserts data is LoginCredentials {
  loginSchema.parse(data);
}
