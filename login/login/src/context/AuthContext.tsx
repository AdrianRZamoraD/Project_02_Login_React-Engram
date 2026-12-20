import { useReducer, useCallback, useEffect, type ReactNode } from 'react';
import type { User, AuthTokens, AuthState } from '../core/domain/entities';
import { authApiClient } from '../core/infrastructure/api';
import { AuthContext } from './AuthContext';

/**
 * Auth actions for the reducer.
 */
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; tokens: AuthTokens } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'RESTORE_SESSION'; payload: { user: User; tokens: AuthTokens } }
  | { type: 'UPDATE_USER'; payload: Partial<User> };

/**
 * Initial auth state.
 */
const initialState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true, // Start loading while checking session
};

/**
 * Auth reducer - handles all auth state transitions.
 */
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
      };

    case 'LOGIN_SUCCESS':
    case 'RESTORE_SESSION':
      return {
        user: action.payload.user,
        tokens: action.payload.tokens,
        isAuthenticated: true,
        isLoading: false,
      };

    case 'LOGIN_FAILURE':
      return {
        ...initialState,
        isLoading: false,
      };

    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      };

    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };

    default:
      return state;
  }
}

/**
 * Storage key for persisting auth tokens.
 */
const TOKEN_STORAGE_KEY = 'auth_tokens';

/**
 * AuthProvider component.
 * Provides authentication state and actions to the app.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        // Check for stored tokens
        const storedTokens = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (storedTokens) {
          const tokens: AuthTokens = JSON.parse(storedTokens);

          // TODO: Validate token with backend and get user data
          // For now, we'll just check if we have valid tokens
          if (tokens.accessToken) {
            // Simulate getting user from token
            // In real app, you'd call /api/auth/me
            dispatch({
              type: 'RESTORE_SESSION',
              payload: {
                user: {
                  id: 'restored-user',
                  email: 'user@example.com',
                  name: 'User',
                },
                tokens,
              },
            });
            return;
          }
        }
      } catch {
        // Invalid stored data - clear it
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }

      dispatch({ type: 'LOGOUT' });
    };

    restoreSession();
  }, []);

  // Persist tokens when they change
  useEffect(() => {
    if (state.tokens) {
      localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(state.tokens));
    } else if (!state.isLoading) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, [state.tokens, state.isLoading]);

  /**
   * Login handler.
   */
  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'LOGIN_START' });

    const result = await authApiClient.login({
      email,
      password,
      rememberMe: false,
    });

    if (result.ok) {
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: result.value.user,
          tokens: result.value.tokens,
        },
      });
    } else {
      dispatch({ type: 'LOGIN_FAILURE' });
      throw result.error;
    }
  }, []);

  /**
   * Logout handler.
   */
  const logout = useCallback(async () => {
    await authApiClient.logout();
    dispatch({ type: 'LOGOUT' });
  }, []);

  /**
   * Update user data.
   */
  const updateUser = useCallback((data: Partial<User>) => {
    dispatch({ type: 'UPDATE_USER', payload: data });
  }, []);

  const value = {
    state,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
