/**
 * Logging Middleware — Core Logger
 * 
 * The main Log() function that:
 * 1. Validates input against strict constraints
 * 2. Sends a POST request to the evaluation-service /logs endpoint
 * 3. Outputs a color-coded log to the browser console
 * 
 * The logger must be initialized with initLogger() before use.
 * Log calls are non-blocking (fire-and-forget) to avoid impacting app performance.
 */

import { LogStack, LogLevel, LogPackage, LogEntry, LoggerConfig } from "./types";
import { validateLogEntry } from "./validator";

/** Internal logger configuration — set by initLogger() */
let config: LoggerConfig | null = null;

/**
 * Console color map for each log level.
 * Makes log output scannable in browser DevTools.
 */
const LEVEL_COLORS: Record<LogLevel, string> = {
  debug: "#8B8B8B",  // Gray
  info: "#4FC3F7",   // Light blue
  warn: "#FFB74D",   // Orange
  error: "#EF5350",  // Red
  fatal: "#FF1744",  // Bright red
};

/**
 * Console style for each log level — includes background for fatal.
 */
function getConsoleStyle(level: LogLevel): string {
  if (level === "fatal") {
    return `color: white; background: ${LEVEL_COLORS[level]}; padding: 2px 6px; border-radius: 3px; font-weight: bold;`;
  }
  return `color: ${LEVEL_COLORS[level]}; font-weight: ${level === "error" ? "bold" : "normal"};`;
}

/**
 * Initialize the logging middleware.
 * Must be called once before using Log().
 * 
 * @param loggerConfig - Configuration with API URL and token provider
 * 
 * @example
 * ```ts
 * initLogger({
 *   apiBaseUrl: "http://20.207.122.201/evaluation-service",
 *   getToken: () => localStorage.getItem("auth_token"),
 *   consoleOutput: true,
 * });
 * ```
 */
export function initLogger(loggerConfig: LoggerConfig): void {
  config = {
    consoleOutput: true, // Default: also log to console
    ...loggerConfig,
  };
  // Log the initialization itself (directly to console since logger is just starting)
  console.log(
    "%c[Logger] ✓ Initialized with API: " + config.apiBaseUrl,
    "color: #66BB6A; font-weight: bold;"
  );
}

/**
 * Core logging function — the main public API.
 * 
 * Validates inputs, sends log to the API, and outputs to console.
 * Non-blocking: the API call runs asynchronously without awaiting.
 * 
 * @param stack   - "frontend" or "backend"
 * @param level   - "debug" | "info" | "warn" | "error" | "fatal"
 * @param pkg     - Module category (e.g., "api", "component", "hook", "page", "state", "style")
 * @param message - Descriptive log message
 * 
 * @example
 * ```ts
 * // Log a successful API call
 * Log("frontend", "info", "api", "User registration successful for john@example.com");
 * 
 * // Log a component error
 * Log("frontend", "error", "component", "Form validation failed: email is required");
 * ```
 */
export function Log(
  stack: LogStack,
  level: LogLevel,
  pkg: LogPackage,
  message: string
): void {
  // Validate inputs — throws on invalid values
  try {
    validateLogEntry(stack, level, pkg, message);
  } catch (validationError) {
    console.error(
      "%c[Logger] Validation Error:",
      "color: #EF5350; font-weight: bold;",
      (validationError as Error).message
    );
    return; // Don't send invalid logs to the API
  }

  // Build the log entry
  const entry: LogEntry = {
    stack,
    level,
    package: pkg,
    message,
  };

  // Console output (if enabled)
  if (config?.consoleOutput !== false) {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}] [${stack}/${pkg}]`;
    console.log(`%c${prefix} ${message}`, getConsoleStyle(level));
  }

  // Send to API (non-blocking fire-and-forget)
  sendLogToApi(entry);
}

/**
 * Sends the log entry to the evaluation-service API.
 * Runs asynchronously — errors are caught and logged to console
 * without disrupting the application.
 */
async function sendLogToApi(entry: LogEntry): Promise<void> {
  if (!config) {
    console.warn(
      "%c[Logger] Not initialized. Call initLogger() before using Log().",
      "color: #FFB74D;"
    );
    return;
  }

  const token = config.getToken();

  try {
    const response = await fetch(`${config.apiBaseUrl}/logs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(entry),
    });

    if (!response.ok) {
      console.warn(
        `%c[Logger] API responded with ${response.status}: ${response.statusText}`,
        "color: #FFB74D;"
      );
    }
  } catch (networkError) {
    // Gracefully handle network failures — never crash the app
    console.warn(
      "%c[Logger] Failed to send log to API (network error):",
      "color: #FFB74D;",
      (networkError as Error).message
    );
  }
}
