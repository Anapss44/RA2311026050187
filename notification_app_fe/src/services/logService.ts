/**
 * Log Service — App-level wrapper for the logging middleware
 * 
 * Initializes the logging middleware with the evaluation-service API
 * and re-exports the Log function for app-wide usage.
 * 
 * USAGE: Import { Log } from this file in any component or service.
 * 
 * LOGGING DESIGN:
 * - The logger is initialized once when this module loads
 * - The getToken callback reads the JWT from localStorage on each call
 * - This ensures the logger always uses the latest token
 * - If no token is available, the Authorization header is omitted
 */

import { initLogger, Log } from "@logging/index";

// API base URL — read from .env (VITE_ prefix required by Vite)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://20.207.122.201/evaluation-service";

/**
 * Token provider callback — called on every Log() invocation
 * to retrieve the current auth token from localStorage.
 * Returns null if no token exists (pre-authentication state).
 */
const getToken = (): string | null => {
  return localStorage.getItem("auth_token");
};

// Initialize the logging middleware on module load
// This is a one-time setup that configures the API endpoint and token provider
initLogger({
  apiBaseUrl: API_BASE_URL,
  getToken,
  consoleOutput: true, // Enable color-coded console output for development
});

// Re-export Log for convenient usage throughout the app
// Example: import { Log } from '../services/logService';
export { Log };
