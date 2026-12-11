/**
 * Admin API configuration.
 *
 * Mock mode (default): all data lives in the browser (localStorage), so every
 * screen works without a backend.
 *
 * To switch to the real API, add to .env.local:
 *   NEXT_PUBLIC_ADMIN_USE_MOCK=false
 *   NEXT_PUBLIC_ADMIN_API_URL=https://your-api.com/api   (optional, defaults to /api)
 */
export const USE_MOCK = process.env.NEXT_PUBLIC_ADMIN_USE_MOCK !== "false";

export const API_BASE_URL = process.env.NEXT_PUBLIC_ADMIN_API_URL || "/api";

export const TOKEN_STORAGE_KEY = "suh_admin_token";
export const USER_STORAGE_KEY = "suh_admin_user";

/** Simulated network latency for mock mode (ms). */
export const MOCK_LATENCY = 350;

/** Demo credentials shown on the login screen in mock mode. */
export const MOCK_CREDENTIALS = {
  email: "admin@suhtech.in",
  password: "admin123",
};
