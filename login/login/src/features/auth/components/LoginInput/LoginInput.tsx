import type { InputHTMLAttributes } from 'react';
import { forwardRef } from 'react';

interface LoginInputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Error message to display */
  error?: string;
  /** Label for the input */
  label?: string;
}

/**
 * Email input component with validation error display.
 */
export const LoginInput = forwardRef<HTMLInputElement, LoginInputProps>(
  function LoginInput({ label = 'Email', error, className = '', id, ...props }, ref) {
    const inputId = id ?? 'email';
    const hasError = Boolean(error);

    return (
      <div className={`form-field ${className}`}>
        <label htmlFor={inputId} className="form-field__label">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          type="email"
          autoComplete="email"
          className={`form-field__input ${hasError ? 'form-field__input--error' : ''}`}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${inputId}-error` : undefined}
          {...props}
        />
        {hasError && (
          <span id={`${inputId}-error`} className="form-field__error" role="alert">
            {error}
          </span>
        )}
      </div>
    );
  }
);
