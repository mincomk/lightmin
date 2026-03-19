// API Response Types

export interface ApiResponse<T = unknown> {
  success?: boolean;
  error?: string;
  data?: T;
}

export interface ApiError {
  error: string;
  status?: number;
}

// Generic API hook state
export interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// API method types
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface ApiRequestConfig {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
}