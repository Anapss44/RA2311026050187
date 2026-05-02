/**
 * API Service — Public API data fetching
 * 
 * Fetches user data from JSONPlaceholder API for the dashboard.
 * Demonstrates logging integration with external API calls.
 * 
 * LOGGING: Logs the full lifecycle of API calls —
 * initiation, success (with data count), and failure (with error details).
 */

import axios, { AxiosError } from "axios";
import { Log } from "./logService";
import type { PublicUser } from "../types";

/** JSONPlaceholder public API — no auth required */
const PUBLIC_API_URL = "https://jsonplaceholder.typicode.com";

/**
 * Fetch all users from the JSONPlaceholder API.
 * 
 * Used by the Dashboard page to display a user directory.
 * 
 * @returns Array of PublicUser objects
 * @throws Error if the API call fails
 */
export async function fetchUsers(): Promise<PublicUser[]> {
  // Log API call initiation with the target URL
  Log(
    "frontend",
    "info",
    "api",
    `Initiating GET request to ${PUBLIC_API_URL}/users`
  );

  try {
    const response = await axios.get<PublicUser[]>(`${PUBLIC_API_URL}/users`);

    // Log successful fetch with data count
    Log(
      "frontend",
      "info",
      "api",
      `Successfully fetched ${response.data.length} users from JSONPlaceholder API`
    );

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status || "network_error";
    const errorMessage = axiosError.message;

    // Log the failure with meaningful context
    Log(
      "frontend",
      "error",
      "api",
      `Failed to fetch users — status: ${status}, error: ${errorMessage}`
    );

    throw new Error(`Failed to fetch users: ${errorMessage}`);
  }
}

/**
 * Fetch a single user by ID from the JSONPlaceholder API.
 * 
 * @param id - User ID to fetch
 * @returns Single PublicUser object
 * @throws Error if the API call fails
 */
export async function fetchUserById(id: number): Promise<PublicUser> {
  Log(
    "frontend",
    "debug",
    "api",
    `Fetching user details for ID: ${id}`
  );

  try {
    const response = await axios.get<PublicUser>(
      `${PUBLIC_API_URL}/users/${id}`
    );

    Log(
      "frontend",
      "debug",
      "api",
      `Successfully fetched details for user: ${response.data.name}`
    );

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;

    Log(
      "frontend",
      "error",
      "api",
      `Failed to fetch user ID ${id} — error: ${axiosError.message}`
    );

    throw new Error(`Failed to fetch user ${id}: ${axiosError.message}`);
  }
}
