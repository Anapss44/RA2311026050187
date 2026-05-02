/**
 * ErrorBanner Component
 * 
 * Displays error messages with an optional retry button.
 * Animated slide-down entry for visibility.
 * 
 * LOGGING: Logs retry button clicks for user action tracking.
 */

import React from "react";
import { Log } from "../services/logService";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onRetry }) => {
  const handleRetry = () => {
    // Log the retry action for observability
    Log(
      "frontend",
      "info",
      "component",
      `ErrorBanner: user clicked retry — original error: "${message}"`
    );
    onRetry?.();
  };

  return (
    <div className="error-banner" id="error-banner" role="alert">
      <span className="error-banner__icon">⚠️</span>
      <p className="error-banner__message">{message}</p>
      {onRetry && (
        <button
          className="error-banner__retry"
          onClick={handleRetry}
          id="error-retry-btn"
        >
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorBanner;
