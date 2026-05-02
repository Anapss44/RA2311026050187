/**
 * LoginPage — Authentication Trigger
 * 
 * Displays stored credentials (masked) and provides an "Authenticate" button
 * to exchange clientID/clientSecret for a JWT access token.
 * 
 * LOGGING INTEGRATION POINTS:
 * - useEffect mount/unmount (lifecycle tracking)
 * - Button click (user action)
 * - Auth result (success/failure)
 * - Missing credentials (error state)
 */

import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Log } from "../services/logService";
import ErrorBanner from "../components/ErrorBanner";
import type { StoredCredentials } from "../types";

interface LoginPageProps {
  credentials: StoredCredentials | null;
  onAuthenticate: () => Promise<boolean>;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({
  credentials,
  onAuthenticate,
  isAuthenticated,
  isLoading,
  error,
  clearError,
}) => {
  const navigate = useNavigate();

  // Log page mount/unmount lifecycle
  useEffect(() => {
    Log(
      "frontend",
      "debug",
      "page",
      `LoginPage mounted — credentials available: ${!!credentials}, already authenticated: ${isAuthenticated}`
    );

    return () => {
      Log(
        "frontend",
        "debug",
        "page",
        "LoginPage unmounted — user navigated away from login"
      );
    };
  }, []);

  // Auto-redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      Log(
        "frontend",
        "info",
        "page",
        "LoginPage: user is already authenticated, redirecting to dashboard"
      );
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  /**
   * Handle authenticate button click.
   * Exchanges stored credentials for a JWT token.
   */
  const handleAuthenticate = async () => {
    // Log the button click user action
    Log(
      "frontend",
      "info",
      "component",
      "Login button clicked by user — initiating authentication flow"
    );

    const success = await onAuthenticate();

    if (success) {
      Log(
        "frontend",
        "info",
        "page",
        "LoginPage: authentication successful, redirecting to dashboard"
      );
      navigate("/dashboard");
    }
  };

  /**
   * Mask a credential string for display.
   * Shows first 8 chars + dots for security.
   */
  const maskCredential = (value: string): string => {
    if (value.length <= 8) return value;
    return value.substring(0, 8) + "••••••••";
  };

  return (
    <div className="page fade-in">
      <div className="page__container">
        <div className="page__header">
          <h1 className="page__title">Authenticate</h1>
          <p className="page__subtitle">
            Exchange your credentials for an access token
          </p>
        </div>

        {error && <ErrorBanner message={error} onRetry={clearError} />}

        <div className="card auth-card" id="auth-card">
          {credentials ? (
            <>
              <h3
                style={{
                  color: "var(--text-primary)",
                  marginBottom: "var(--space-lg)",
                  fontSize: "var(--font-size-lg)",
                }}
              >
                Stored Credentials
              </h3>

              <div className="auth-card__credentials">
                <div className="auth-card__credential">
                  <span className="auth-card__credential-label">
                    Client ID
                  </span>
                  <span className="auth-card__credential-value">
                    {maskCredential(credentials.clientID)}
                  </span>
                </div>
                <div className="auth-card__credential">
                  <span className="auth-card__credential-label">
                    Client Secret
                  </span>
                  <span className="auth-card__credential-value">
                    {maskCredential(credentials.clientSecret)}
                  </span>
                </div>
              </div>

              <button
                className="btn btn--primary btn--full"
                onClick={handleAuthenticate}
                disabled={isLoading}
                id="authenticate-btn"
              >
                {isLoading ? (
                  <>
                    <span
                      className="loading__spinner"
                      style={{ width: 18, height: 18, borderWidth: 2 }}
                    />
                    Authenticating...
                  </>
                ) : (
                  "🔐 Authenticate"
                )}
              </button>
            </>
          ) : (
            <>
              <div style={{ padding: "var(--space-xl)", textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "3rem",
                    marginBottom: "var(--space-md)",
                  }}
                >
                  🔑
                </p>
                <h3
                  style={{
                    color: "var(--text-primary)",
                    marginBottom: "var(--space-sm)",
                  }}
                >
                  No Credentials Found
                </h3>
                <p
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "var(--font-size-sm)",
                    marginBottom: "var(--space-lg)",
                  }}
                >
                  You need to register first to obtain your client credentials.
                </p>
                <button
                  className="btn btn--secondary"
                  onClick={() => {
                    Log(
                      "frontend",
                      "info",
                      "component",
                      "LoginPage: user clicked 'Go to Register' — no credentials available"
                    );
                    navigate("/");
                  }}
                  id="go-register-btn"
                >
                  Go to Register
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
