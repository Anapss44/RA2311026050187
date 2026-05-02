/**
 * useAuth Hook — Authentication state management
 * 
 * Provides reactive auth state throughout the app.
 * Wraps authService functions and manages state updates.
 * 
 * LOGGING: Logs hook mount/unmount lifecycle and state transitions.
 */

import { useState, useEffect, useCallback } from "react";
import { Log } from "../services/logService";
import {
  register as registerApi,
  authenticate as authenticateApi,
  isAuthenticated as checkAuth,
  getStoredCredentials,
  logout as logoutService,
} from "../services/authService";
import type { RegistrationData, StoredCredentials } from "../types";

interface UseAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  credentials: StoredCredentials | null;
  register: (data: RegistrationData) => Promise<boolean>;
  authenticate: () => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

/**
 * Custom hook for authentication state management.
 * 
 * Manages:
 * - Authentication status (reactive)
 * - Loading states during API calls
 * - Error states with clear functionality
 * - Credential retrieval
 */
export function useAuth(): UseAuthReturn {
  const [isAuthenticatedState, setIsAuthenticated] = useState(checkAuth());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<StoredCredentials | null>(
    getStoredCredentials()
  );

  // Log hook mount/unmount lifecycle
  useEffect(() => {
    Log(
      "frontend",
      "debug",
      "hook",
      `useAuth hook mounted — initial auth state: authenticated=${checkAuth()}`
    );

    return () => {
      Log(
        "frontend",
        "debug",
        "hook",
        "useAuth hook unmounted — cleaning up auth state listener"
      );
    };
  }, []);

  /**
   * Register a new user.
   * On success, updates credentials state and returns true.
   */
  const register = useCallback(
    async (data: RegistrationData): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      Log(
        "frontend",
        "debug",
        "state",
        "Auth state: registration in progress, isLoading=true"
      );

      try {
        await registerApi(data);
        const creds = getStoredCredentials();
        setCredentials(creds);

        Log(
          "frontend",
          "debug",
          "state",
          "Auth state: registration complete, credentials stored"
        );

        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Registration failed";
        setError(message);

        Log(
          "frontend",
          "error",
          "state",
          `Auth state: registration failed — ${message}`
        );

        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /**
   * Authenticate with stored credentials.
   * On success, updates auth state and returns true.
   */
  const authenticate = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    Log(
      "frontend",
      "debug",
      "state",
      "Auth state: authentication in progress, isLoading=true"
    );

    try {
      await authenticateApi();
      setIsAuthenticated(true);

      Log(
        "frontend",
        "debug",
        "state",
        "Auth state: authentication successful, authenticated=true"
      );

      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Authentication failed";
      setError(message);

      Log(
        "frontend",
        "error",
        "state",
        `Auth state: authentication failed — ${message}`
      );

      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Logout — clear all auth data and redirect state.
   */
  const logout = useCallback(() => {
    Log(
      "frontend",
      "info",
      "hook",
      "useAuth: logout triggered by user action"
    );

    logoutService();
    setIsAuthenticated(false);
    setCredentials(null);
    setError(null);
  }, []);

  /** Clear the current error */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isAuthenticated: isAuthenticatedState,
    isLoading,
    error,
    credentials,
    register,
    authenticate,
    logout,
    clearError,
  };
}
