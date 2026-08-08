/**
 * Common/shared types
 */

// API response types
export interface HealthCheckResponse {
  service: string;
  status: string;
}

export interface ErrorResponse {
  error: string;
}