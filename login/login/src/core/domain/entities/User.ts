/**
 * User entity representing the authenticated user.
 */
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

/**
 * Auth tokens returned from the API.
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

/**
 * Complete authentication state.
 */
export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
