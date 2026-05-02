/**
 * Application Types
 * 
 * Shared TypeScript interfaces used across the notification app.
 */

/** User data from JSONPlaceholder API */
export interface PublicUser {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
  };
  company: {
    name: string;
    catchPhrase: string;
  };
}

/** Registration form data */
export interface RegistrationData {
  email: string;
  name: string;
  rollNo: string;
  accessCode: string;
  githubUsername: string;
}

/** Registration API response */
export interface RegistrationResponse {
  clientID: string;
  clientSecret: string;
  [key: string]: unknown;
}

/** Auth token API response */
export interface AuthResponse {
  access_token?: string;
  token?: string;
  token_type?: string;
  [key: string]: unknown;
}

/** Auth credentials stored in localStorage */
export interface StoredCredentials {
  clientID: string;
  clientSecret: string;
}
