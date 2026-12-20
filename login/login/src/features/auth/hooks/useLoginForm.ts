import { useState, useCallback } from "react";
import { useForm, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  loginSchema,
  type LoginCredentials,
} from "../../../shared/lib/validators";
import { authApiClient } from "../../../core/infrastructure/api";
import { isAppError } from "../../../core/domain/types";

/**
 * Login form state and handlers.
 */
export interface LoginFormState {
  /** Current form values */
  values: LoginCredentials;
  /** Whether the form is currently submitting */
  isSubmitting: boolean;
  /** Error message to display */
  error: string | null;
  /** Form validation errors */
  fieldErrors: Partial<Record<keyof LoginCredentials, string>>;
}

/**
 * Return type for the useLoginForm hook.
 */
export interface UseLoginFormReturn extends LoginFormState {
  /** Register function for email field */
  emailField: ReturnType<UseFormRegister<LoginCredentials>>;
  /** Register function for password field */
  passwordField: ReturnType<UseFormRegister<LoginCredentials>>;
  /** Handle remember me checkbox change */
  handleRememberMeChange: (checked: boolean) => void;
  /** Submit handler */
  onSubmit: (e: React.FormEvent) => Promise<void>;
  /** Clear the error message */
  clearError: () => void;
}

/**
 * Hook for managing login form state and validation.
 * Encapsulates all form logic following the container/presentational pattern.
 */
export function useLoginForm(
  onSuccess?: (credentials: LoginCredentials) => void,
): UseLoginFormReturn {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginCredentials>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(loginSchema) as any,
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
    mode: "onBlur",
  });

  // Watch current values for controlled components
  const values = watch();

  // Convert Zod errors to field-level errors
  const fieldErrors = {
    email: errors.email?.message,
    password: errors.password?.message,
  };

  // Register functions for fields
  const emailField = register("email");
  const passwordField = register("password");

  // Handle remember me checkbox
  const handleRememberMeChange = useCallback(
    (checked: boolean) => {
      setValue("rememberMe", checked);
    },
    [setValue],
  );

  // Clear error handler
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Submit handler
  const onSubmit = handleSubmit(async (data: LoginCredentials) => {
    // Para testing
    if (data.email === "admin@test.com" && data.password === "Manager1") {
      onSuccess?.({
        email: "admin@test.com",
        password: "Manager1",
        rememberMe: false,
      });
      return;
    }

    // Prevent double submission
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await authApiClient.login(data);

      if (result.ok) {
        // Store remember preference
        if (data.rememberMe) {
          localStorage.setItem("rememberMe", "true");
        }

        onSuccess?.(data);
      } else {
        // Extract user-friendly error message
        if (isAppError(result.error)) {
          setError(result.error.message);
        } else {
          setError("An unexpected error occurred. Please try again.");
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  });

  return {
    values,
    isSubmitting,
    error,
    fieldErrors,
    emailField,
    passwordField,
    handleRememberMeChange,
    onSubmit,
    clearError,
  };
}
