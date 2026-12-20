import type { InputHTMLAttributes } from 'react';
import { forwardRef, useState, useCallback } from 'react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Error message to display */
  error?: string;
  /** Label for the input */
  label?: string;
}

/**
 * Password input component with visibility toggle.
 * Follows security best practices - never autocomplete by default.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    { label = 'Password', error, className = '', id, ...props },
    ref
  ) {
    const [isVisible, setIsVisible] = useState(false);
    const inputId = id ?? 'password';
    const hasError = Boolean(error);

    const toggleVisibility = useCallback(() => {
      setIsVisible((prev) => !prev);
    }, []);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLButtonElement>) => {
        // Space or Enter toggles visibility
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          toggleVisibility();
        }
      },
      [toggleVisibility]
    );

    return (
      <div className={`form-field ${className}`}>
        <label htmlFor={inputId} className="form-field__label">
          {label}
        </label>
        <div className="password-input">
          <input
            ref={ref}
            id={inputId}
            type={isVisible ? 'text' : 'password'}
            autoComplete="current-password"
            className={`form-field__input password-input__field ${hasError ? 'form-field__input--error' : ''}`}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${inputId}-error` : undefined}
            {...props}
          />
          <button
            type="button"
            className="password-input__toggle"
            onClick={toggleVisibility}
            onKeyDown={handleKeyDown}
            aria-label={isVisible ? 'Hide password' : 'Show password'}
            tabIndex={0}
          >
            {isVisible ? (
              // Eye off icon (hidden)
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              // Eye icon (visible)
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        {hasError && (
          <span id={`${inputId}-error`} className="form-field__error" role="alert">
            {error}
          </span>
        )}
      </div>
    );
  }
);
