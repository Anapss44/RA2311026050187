/**
 * LoadingSpinner Component
 * 
 * Animated loading indicator displayed during async operations.
 * Uses CSS animation defined in index.css.
 */

import React from "react";

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Loading...",
}) => {
  return (
    <div className="loading" id="loading-spinner">
      <div className="loading__spinner" />
      <p className="loading__text">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
