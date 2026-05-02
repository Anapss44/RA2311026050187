/**
 * Logging Middleware — Type Definitions
 * 
 * Strict union types enforce valid values at compile time.
 * All values MUST be lowercase strings as per API constraints.
 */

/** Allowed stack values — identifies the application layer */
export type LogStack = "frontend" | "backend";

/** Allowed log severity levels — ordered from least to most severe */
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

/** Allowed package names for frontend stack — categorizes the source module */
export type FrontendPackage = "api" | "component" | "hook" | "page" | "state" | "style";

/** Allowed package names for backend stack — can be extended as needed */
export type BackendPackage = string;

/** Combined package type — contextual based on stack */
export type LogPackage = FrontendPackage | BackendPackage;

/** Shape of the log entry sent to the API */
export interface LogEntry {
  stack: LogStack;
  level: LogLevel;
  package: string;
  message: string;
}

/** Configuration for the logger initialization */
export interface LoggerConfig {
  /** Base URL for the evaluation service API */
  apiBaseUrl: string;
  /** Callback that returns the current auth token */
  getToken: () => string | null;
  /** If true, also log to browser console (default: true) */
  consoleOutput?: boolean;
}

/** All valid stack values as a readonly array (for runtime validation) */
export const VALID_STACKS: readonly LogStack[] = ["frontend", "backend"] as const;

/** All valid level values as a readonly array (for runtime validation) */
export const VALID_LEVELS: readonly LogLevel[] = ["debug", "info", "warn", "error", "fatal"] as const;

/** All valid frontend package values as a readonly array (for runtime validation) */
export const VALID_FRONTEND_PACKAGES: readonly FrontendPackage[] = [
  "api", "component", "hook", "page", "state", "style"
] as const;
