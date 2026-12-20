import { createContext } from 'react';
import type { User } from '../core/domain/entities';

/**
 * Auth context value interface.
 */
export interface AuthContextValue {
  /** Current auth state */
  state: AuthState;
  /** Login with credentials */
  login: (email: string, password: string) => Promise<void>;
  /** Logout the current user */
  logout: () => Promise<void>;
  /** Update user profile data */
  updateUser: (data: Partial<User>) => void;
}

/**
 * Auth state interface.
 */
export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

/**
 * Auth tokens interface.
 */
interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

/**
 * Auth context.
 */
export const AuthContext = createContext<AuthContextValue | null>(null);
