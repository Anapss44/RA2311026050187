/**
 * Logging Middleware — Input Validator
 * 
 * Runtime validation ensures all log entries conform to API constraints.
 * Provides descriptive error messages for debugging invalid log calls.
 */

import {
  LogStack,
  LogLevel,
  LogPackage,
  VALID_STACKS,
  VALID_LEVELS,
  VALID_FRONTEND_PACKAGES,
} from "./types";

/**
 * Validates that a value is a non-empty lowercase string.
 * @throws Error if the value is empty or contains uppercase characters
 */
function assertLowercase(field: string, value: string): void {
  if (!value || value.trim().length === 0) {
    throw new Error(`[LogValidator] "${field}" must be a non-empty string.`);
  }
  if (value !== value.toLowerCase()) {
    throw new Error(
      `[LogValidator] "${field}" must be lowercase. Got: "${value}"`
    );
  }
}

/**
 * Validates that a value belongs to an allowed set.
 * @throws Error if the value is not in the allowed set
 */
function assertOneOf<T extends string>(
  field: string,
  value: string,
  allowed: readonly T[]
): void {
  if (!allowed.includes(value as T)) {
    throw new Error(
      `[LogValidator] "${field}" must be one of [${allowed.join(", ")}]. Got: "${value}"`
    );
  }
}

/**
 * Validates all fields of a log entry before sending to the API.
 * 
 * Rules:
 * - All values must be lowercase
 * - stack must be "frontend" or "backend"
 * - level must be one of: debug, info, warn, error, fatal
 * - package must be one of: api, component, hook, page, state, style (for frontend)
 * - message must be non-empty
 * 
 * @throws Error with descriptive message on validation failure
 */
export function validateLogEntry(
  stack: LogStack,
  level: LogLevel,
  pkg: LogPackage,
  message: string
): void {
  // Validate lowercase constraint on all fields
  assertLowercase("stack", stack);
  assertLowercase("level", level);
  assertLowercase("package", pkg);

  // Validate against allowed values
  assertOneOf("stack", stack, VALID_STACKS);
  assertOneOf("level", level, VALID_LEVELS);

  // Frontend-specific package validation
  if (stack === "frontend") {
    assertOneOf("package", pkg, VALID_FRONTEND_PACKAGES);
  }

  // Message must be non-empty (but can be any string)
  if (!message || message.trim().length === 0) {
    throw new Error('[LogValidator] "message" must be a non-empty string.');
  }
}
