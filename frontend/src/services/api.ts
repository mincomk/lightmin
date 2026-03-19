import type { ApiRequestConfig, ApiError } from '../types/api';
import { API_BASE_URL } from '../utils/constants';

/**
 * Custom error class for API errors
 */
export class LightminApiError extends Error {
  status?: number;
  endpoint?: string;

  constructor(
    message: string,
    status?: number,
    endpoint?: string
  ) {
    super(message);
    this.name = 'LightminApiError';
    this.status = status;
    this.endpoint = endpoint;
  }
}

/**
 * Base API client with error handling and type safety
 */
export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Make HTTP request with proper error handling
   */
  private async request<T>(
    endpoint: string,
    config: ApiRequestConfig = {}
  ): Promise<T> {
    const { method = 'GET', body, signal } = config;
    
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
        signal,
      });

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        
        try {
          const errorData: ApiError = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // If error response isn't JSON, use status text
        }
        
        throw new LightminApiError(errorMessage, response.status, endpoint);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      if (error instanceof LightminApiError) {
        throw error;
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new LightminApiError(
          'Network error - check connection and API server',
          0,
          endpoint
        );
      }
      
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new LightminApiError('Request cancelled', 0, endpoint);
      }
      
      throw new LightminApiError(
        error instanceof Error ? error.message : 'Unknown error occurred',
        0,
        endpoint
      );
    }
  }

  /**
   * GET request
   */
  async get<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', signal });
  }

  /**
   * POST request
   */
  async post<T>(endpoint: string, body?: unknown, signal?: AbortSignal): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body, signal });
  }

  /**
   * PUT request
   */
  async put<T>(endpoint: string, body?: unknown, signal?: AbortSignal): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body, signal });
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE', signal });
  }
}

// Default API client instance
export const apiClient = new ApiClient();

/**
 * Utility function to create AbortController with timeout
 */
export function createTimeoutSignal(timeoutMs: number = 10000): AbortSignal {
  const controller = new AbortController();
  
  setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  
  return controller.signal;
}