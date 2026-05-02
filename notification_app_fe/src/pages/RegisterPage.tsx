/**
 * RegisterPage — User Registration Form
 * 
 * Collects user data (email, name, rollNo, accessCode, GitHub username)
 * and sends it to the evaluation-service /register endpoint.
 * 
 * LOGGING INTEGRATION POINTS:
 * - useEffect mount/unmount (lifecycle tracking)
 * - Form submission (user action)
 * - Input validation (error handling)
 * - API call result (success/failure)
 */

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Log } from "../services/logService";
import ErrorBanner from "../components/ErrorBanner";
import type { RegistrationData } from "../types";

interface RegisterPageProps {
  onRegister: (data: RegistrationData) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({
  onRegister,
  isLoading,
  error,
  clearError,
}) => {
  const navigate = useNavigate();

  // Form state
  const [formData, setFormData] = useState<RegistrationData>({
    email: "",
    name: "",
    rollNo: "",
    accessCode: "",
    githubUsername: "",
  });
  const [success, setSuccess] = useState(false);

  // Log page mount/unmount lifecycle
  useEffect(() => {
    Log(
      "frontend",
      "debug",
      "page",
      "RegisterPage mounted — registration form is now visible to user"
    );

    return () => {
      Log(
        "frontend",
        "debug",
        "page",
        "RegisterPage unmounted — user navigated away from registration"
      );
    };
  }, []);

  /**
   * Handle input field changes.
   * Clears any existing error when user starts typing.
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error on input change
    if (error) {
      clearError();
    }
  };

  /**
   * Handle form submission.
   * Validates inputs, then calls the register API.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Log form submission user action
    Log(
      "frontend",
      "info",
      "component",
      `Registration form submitted by user with email: ${formData.email}`
    );

    // Client-side validation
    const emptyFields = Object.entries(formData)
      .filter(([, value]) => !value.trim())
      .map(([key]) => key);

    if (emptyFields.length > 0) {
      // Log validation failure
      Log(
        "frontend",
        "warn",
        "component",
        `Registration form validation failed — empty fields: ${emptyFields.join(", ")}`
      );
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Log(
        "frontend",
        "warn",
        "component",
        `Registration form validation failed — invalid email format: ${formData.email}`
      );
      return;
    }

    try {
      const result = await onRegister(formData);

      if (result) {
        setSuccess(true);
        // Log successful registration completion
        Log(
          "frontend",
          "info",
          "page",
          "RegisterPage: registration flow completed successfully, redirecting to login"
        );

        // Navigate to login after a short delay to show success message
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (err) {
      // Log unexpected error in form submission
      Log(
        "frontend",
        "error",
        "page",
        `RegisterPage: unexpected error during form submission — ${err instanceof Error ? err.message : "unknown error"}`
      );
    }
  };

  return (
    <div className="page fade-in">
      <div className="page__container">
        <div className="page__header">
          <h1 className="page__title">Create Account</h1>
          <p className="page__subtitle">
            Register with the evaluation service to get started
          </p>
        </div>

        {error && <ErrorBanner message={error} onRetry={clearError} />}

        {success && (
          <div className="success-banner" style={{ maxWidth: 480, margin: "0 auto var(--space-lg)" }}>
            <span className="success-banner__icon">✅</span>
            <span className="success-banner__message">
              Registration successful! Redirecting to login...
            </span>
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} id="register-form">
          <div className="card" style={{ padding: "var(--space-xl)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
              <div className="form__group">
                <label className="form__label" htmlFor="reg-email">
                  Email Address
                </label>
                <input
                  className="form__input"
                  type="email"
                  id="reg-email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="form__group">
                <label className="form__label" htmlFor="reg-name">
                  Full Name
                </label>
                <input
                  className="form__input"
                  type="text"
                  id="reg-name"
                  name="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form__group">
                <label className="form__label" htmlFor="reg-rollNo">
                  Roll Number
                </label>
                <input
                  className="form__input"
                  type="text"
                  id="reg-rollNo"
                  name="rollNo"
                  placeholder="2021XXXX"
                  value={formData.rollNo}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form__group">
                <label className="form__label" htmlFor="reg-accessCode">
                  Access Code
                </label>
                <input
                  className="form__input"
                  type="text"
                  id="reg-accessCode"
                  name="accessCode"
                  placeholder="Enter your access code"
                  value={formData.accessCode}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form__group">
                <label className="form__label" htmlFor="reg-githubUsername">
                  GitHub Username
                </label>
                <input
                  className="form__input"
                  type="text"
                  id="reg-githubUsername"
                  name="githubUsername"
                  placeholder="your-github-username"
                  value={formData.githubUsername}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--full"
                disabled={isLoading}
                id="register-submit-btn"
              >
                {isLoading ? (
                  <>
                    <span className="loading__spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                    Registering...
                  </>
                ) : (
                  "Register"
                )}
              </button>
            </div>
          </div>

          <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "var(--font-size-sm)" }}>
            Already registered?{" "}
            <a onClick={() => navigate("/login")} style={{ cursor: "pointer" }}>
              Go to Login
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
