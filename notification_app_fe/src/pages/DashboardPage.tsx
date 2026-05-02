/**
 * DashboardPage — User Directory from Public API
 * 
 * Fetches and displays user data from JSONPlaceholder API.
 * Demonstrates loading states, error handling, and data rendering.
 * 
 * LOGGING INTEGRATION POINTS:
 * - useEffect mount/unmount (lifecycle tracking)
 * - Data fetch lifecycle (initiation, success, failure)
 * - User card interactions
 * - Error retry actions
 * - Refresh button clicks
 */

import React, { useEffect } from "react";
import { Log } from "../services/logService";
import { fetchUsers } from "../services/apiService";
import { useFetch } from "../hooks/useFetch";
import UserCard from "../components/UserCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBanner from "../components/ErrorBanner";
import type { PublicUser } from "../types";

const DashboardPage: React.FC = () => {
  // Fetch users with the reusable hook — logging is built into useFetch
  const {
    data: users,
    isLoading,
    error,
    refetch,
  } = useFetch<PublicUser[]>(fetchUsers, "users list");

  // Log page mount/unmount lifecycle
  useEffect(() => {
    Log(
      "frontend",
      "debug",
      "page",
      "DashboardPage mounted — initiating user directory data fetch"
    );

    return () => {
      Log(
        "frontend",
        "debug",
        "page",
        "DashboardPage unmounted — cleanup complete"
      );
    };
  }, []);

  /**
   * Handle refresh button click.
   */
  const handleRefresh = () => {
    Log(
      "frontend",
      "info",
      "component",
      "Dashboard: refresh button clicked — refetching user data"
    );
    refetch();
  };

  return (
    <div className="page fade-in">
      <div className="page__container">
        <div className="page__header">
          <h1 className="page__title">User Directory</h1>
          <p className="page__subtitle">
            Fetched from JSONPlaceholder API — all interactions are logged
          </p>
        </div>

        {/* Stats Bar */}
        <div className="stats-bar">
          <div className="stat-chip">
            👥 Users:{" "}
            <span className="stat-chip__value">
              {users ? users.length : "—"}
            </span>
          </div>
          <div className="stat-chip">
            📡 Source:{" "}
            <span className="stat-chip__value">JSONPlaceholder</span>
          </div>
          <div className="stat-chip">
            🟢 Status:{" "}
            <span className="stat-chip__value">
              {isLoading ? "Loading" : error ? "Error" : "Ready"}
            </span>
          </div>
          <button
            className="btn btn--secondary btn--sm"
            onClick={handleRefresh}
            disabled={isLoading}
            id="dashboard-refresh-btn"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div style={{ marginBottom: "var(--space-lg)" }}>
            <ErrorBanner message={error} onRetry={refetch} />
          </div>
        )}

        {/* Loading State */}
        {isLoading && <LoadingSpinner message="Fetching user directory..." />}

        {/* Data Display */}
        {!isLoading && !error && users && (
          <div className="user-grid">
            {users.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && users && users.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "var(--space-3xl)",
              color: "var(--text-muted)",
            }}
          >
            <p style={{ fontSize: "3rem", marginBottom: "var(--space-md)" }}>
              📭
            </p>
            <p>No users found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
