import type { User, AuthTokens } from '../../domain/entities';
import type { Result } from '../../domain/types';
import type { LoginCredentials } from '../../../shared/lib/validators';
import { AppError, APP_ERROR_CODES } from '../../domain/types';
import type { AppErrorCode } from '../../domain/types';

/**
 * Login response from the API.
 */
interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

/**
 * Authentication API client.
 * Handles all auth-related HTTP requests.
 */
export class AuthApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  /**
   * Login with email and password.
   * Returns the authenticated user and tokens on success.
   */
  async login(
    credentials: LoginCredentials
  ): Promise<Result<LoginResponse, AppError>> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
        credentials: 'include', // Include cookies for httpOnly token storage
      });

      if (!response.ok) {
        return this.handleHttpError(response);
      }

      const data = await response.json();

      // Validate response structure
      if (!this.isLoginResponse(data)) {
        return {
          ok: false,
          error: new AppError(
            APP_ERROR_CODES.SERVER_ERROR as AppErrorCode,
            'Invalid response from server'
          ),
        };
      }

      return { ok: true, value: data };
    } catch (error) {
      // Network errors, CORS, etc.
      if (error instanceof TypeError) {
        return {
          ok: false,
          error: new AppError(
            APP_ERROR_CODES.NETWORK_ERROR as AppErrorCode,
            'Unable to connect to the server. Please check your connection.'
          ),
        };
      }

      return {
        ok: false,
        error: new AppError(
          APP_ERROR_CODES.UNKNOWN_ERROR as AppErrorCode,
          'An unexpected error occurred'
        ),
      };
    }
  }

  /**
   * Logout the current user.
   */
  async logout(): Promise<Result<void, AppError>> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        // Logout should rarely fail, but we don't want to block the user
        console.warn('Logout request failed');
      }

      return { ok: true, value: undefined };
    } catch {
      return { ok: true, value: undefined }; // Don't block on logout errors
    }
  }

  /**
   * Refresh the access token using the refresh token.
   */
  async refreshToken(): Promise<Result<AuthTokens, AppError>> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        return this.handleHttpError(response);
      }

      const data = await response.json();
      return { ok: true, value: data.tokens };
    } catch {
      return {
        ok: false,
        error: new AppError(
          APP_ERROR_CODES.NETWORK_ERROR as AppErrorCode,
          'Failed to refresh session'
        ),
      };
    }
  }

  /**
   * Handle HTTP error responses with user-friendly messages.
   */
  private handleHttpError(response: Response): Result<never, AppError> {
    switch (response.status) {
      case 401:
        return {
          ok: false,
          error: new AppError(
            APP_ERROR_CODES.INVALID_CREDENTIALS as AppErrorCode,
            'Invalid email or password'
          ),
        };
      case 429:
        return {
          ok: false,
          error: new AppError(
            APP_ERROR_CODES.RATE_LIMITED as AppErrorCode,
            'Too many attempts. Please wait a moment and try again.'
          ),
        };
      case 500:
      case 502:
      case 503:
        return {
          ok: false,
          error: new AppError(
            APP_ERROR_CODES.SERVER_ERROR as AppErrorCode,
            'Server error. Please try again later.'
          ),
        };
      default:
        return {
          ok: false,
          error: new AppError(
            APP_ERROR_CODES.UNKNOWN_ERROR as AppErrorCode,
            'Something went wrong. Please try again.'
          ),
        };
    }
  }

  /**
   * Type guard to validate login response structure.
   */
  private isLoginResponse(data: unknown): data is LoginResponse {
    if (typeof data !== 'object' || data === null) return false;

    const obj = data as Record<string, unknown>;

    return (
      typeof obj.user === 'object' &&
      obj.user !== null &&
      typeof (obj.user as Record<string, unknown>).id === 'string' &&
      typeof (obj.user as Record<string, unknown>).email === 'string' &&
      typeof obj.tokens === 'object' &&
      obj.tokens !== null &&
      typeof (obj.tokens as Record<string, unknown>).accessToken === 'string'
    );
  }
}

/**
 * Singleton instance of the auth API client.
 */
export const authApiClient = new AuthApiClient();
