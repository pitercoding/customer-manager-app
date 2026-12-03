import { NonNullableFormBuilder, Validators } from '@angular/forms';

// These rules mirror the backend validation in the Customer entity.
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\.[A-Za-z]{2,})?$/;
const PHONE_PATTERN = /^[+]?[(]?[0-9]{1,4}[)]?[0-9\s.-]{6,15}$/;

/** Builds the reactive form shared by the "add" and "update" customer screens. */
export function buildCustomerForm(fb: NonNullableFormBuilder) {
  return fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [
      Validators.required,
      Validators.email,
      Validators.maxLength(150),
      Validators.pattern(EMAIL_PATTERN),
    ]],
    phone: ['', [Validators.required, Validators.maxLength(20), Validators.pattern(PHONE_PATTERN)]],
  });
}

const OFFLINE_MESSAGE =
  'Could not reach the server. It may be waking up, so please try again in a moment.';

/**
 * Turns an HTTP error from the API into a message that is safe to show to the user.
 * Prefers field errors, then the API message, then a generic fallback.
 */
export function extractServerError(err: unknown, fallback: string): string {
  const error = err as {
    status?: number;
    error?: { message?: string; errors?: Record<string, string> };
  };

  const fieldErrors = Object.values(error?.error?.errors ?? {});
  if (fieldErrors.length > 0) {
    return fieldErrors.join(' ');
  }
  if (error?.error?.message) {
    return error.error.message;
  }
  if (error?.status === 0) {
    return OFFLINE_MESSAGE;
  }
  return fallback;
}

export type CustomerForm = ReturnType<typeof buildCustomerForm>;
