/**
 * Logging Middleware — Public API
 * 
 * Usage:
 * 1. Import and initialize: initLogger({ apiBaseUrl, getToken })
 * 2. Use Log() anywhere: Log("frontend", "info", "api", "message")
 * 
 * All types are exported for type-safe usage in consuming applications.
 */

export { Log, initLogger } from "./logger";

export type {
  LogStack,
  LogLevel,
  FrontendPackage,
  BackendPackage,
  LogPackage,
  LogEntry,
  LoggerConfig,
} from "./types";

export {
  VALID_STACKS,
  VALID_LEVELS,
  VALID_FRONTEND_PACKAGES,
} from "./types";

export { validateLogEntry } from "./validator";
