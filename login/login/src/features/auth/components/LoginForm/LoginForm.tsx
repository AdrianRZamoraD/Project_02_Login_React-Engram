import { useLoginForm } from '../../hooks';
import { LoginInput } from '../LoginInput';
import { PasswordInput } from '../PasswordInput';
import { Button } from '../../../../shared/components/Button';

interface LoginFormProps {
  /** Callback when login is successful */
  onSuccess?: () => void;
}

/**
 * Login form component.
 * Handles user authentication with email and password.
 * 
 * Features:
 * - Email and password validation
 * - Password visibility toggle
 * - Remember me functionality
 * - Loading state during submission
 * - Accessible error messages
 */
export function LoginForm({ onSuccess }: LoginFormProps) {
  const {
    values,
    isSubmitting,
    error,
    fieldErrors,
    emailField,
    passwordField,
    handleRememberMeChange,
    onSubmit,
    clearError,
  } = useLoginForm(onSuccess);

  return (
    <form className="login-form" onSubmit={onSubmit} noValidate>
      {/* Header */}
      <div className="login-form__header">
        <h1 className="login-form__title">Welcome back</h1>
        <p className="login-form__subtitle">
          Enter your credentials to access your account
        </p>
      </div>

      {/* Global error message */}
      {error && (
        <div className="alert alert--error" role="alert">
          <svg className="alert__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
          <button
            type="button"
            className="alert__dismiss"
            onClick={clearError}
            aria-label="Dismiss error"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      {/* Email field */}
      <LoginInput
        {...emailField}
        value={values.email}
        onChange={(e) => {
          clearError();
          emailField.onChange(e);
        }}
        error={fieldErrors.email}
        placeholder="you@example.com"
        disabled={isSubmitting}
        autoFocus
        required
      />

      {/* Password field */}
      <PasswordInput
        {...passwordField}
        value={values.password}
        onChange={(e) => {
          clearError();
          passwordField.onChange(e);
        }}
        error={fieldErrors.password}
        placeholder="Enter your password"
        disabled={isSubmitting}
        required
      />

      {/* Remember me + Forgot password */}
      <div className="login-form__options">
        <label className="checkbox">
          <input
            type="checkbox"
            checked={values.rememberMe}
            onChange={(e) => handleRememberMeChange(e.target.checked)}
            disabled={isSubmitting}
          />
          <span className="checkbox__mark" />
          <span className="checkbox__label">Remember me</span>
        </label>
        <a href="/forgot-password" className="login-form__forgot">
          Forgot password?
        </a>
      </div>

      {/* Submit button */}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isSubmitting}
        className="login-form__submit"
      >
        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </Button>

      {/* Sign up link */}
      <p className="login-form__footer">
        Don't have an account?{' '}
        <a href="/signup" className="login-form__signup">
          Sign up
        </a>
      </p>
    </form>
  );
}
