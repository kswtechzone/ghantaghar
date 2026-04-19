/**
 * Password & Input Validation Utilities
 * ======================================
 * Centralized validation logic used by both frontend and backend.
 * Password policy: min 8 chars, at least 1 uppercase, 1 lowercase, 1 digit, 1 symbol.
 */

export interface PasswordValidation {
  isValid: boolean;
  errors: string[];
  strength: "weak" | "fair" | "strong";
}

const PASSWORD_MIN_LENGTH = 8;

// Symbols allowed (common keyboard symbols)
const SYMBOL_REGEX = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/;

export function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];

  if (!password || typeof password !== "string") {
    return { isValid: false, errors: ["Password is required."], strength: "weak" };
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    errors.push(`Must be at least ${PASSWORD_MIN_LENGTH} characters.`);
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Must contain at least one lowercase letter (a-z).");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Must contain at least one uppercase letter (A-Z).");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Must contain at least one number (0-9).");
  }

  if (!SYMBOL_REGEX.test(password)) {
    errors.push("Must contain at least one symbol (!@#$%^&* etc).");
  }

  // Determine strength
  let strength: "weak" | "fair" | "strong" = "weak";
  if (errors.length === 0) {
    strength = password.length >= 12 ? "strong" : "fair";
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
}

/**
 * Sanitize a plain text input to prevent injection attacks.
 * Strips HTML tags, trims whitespace, and limits length.
 */
export function sanitizeInput(input: string, maxLength = 255): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>/g, "") // Strip HTML tags
    .replace(/[<>]/g, "")    // Remove residual angle brackets
    .trim()
    .slice(0, maxLength);
}

/**
 * Validate email format strictly on the server.
 */
export function isValidEmail(email: string): boolean {
  if (typeof email !== "string") return false;
  // RFC 5322 simplified — catches the vast majority of real-world emails
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim()) && email.length <= 254;
}
