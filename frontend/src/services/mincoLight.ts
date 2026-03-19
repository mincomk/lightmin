import type {
  MincoLightStatus,
  MincoLightSetRequest,
  MincoPatternRequest,
  MincoMorseRequest
} from '../types/lights';
import { apiClient } from './api';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Minco Light API service
 */
export const mincoLightService = {
  /**
   * Get current light status
   */
  async getStatus(signal?: AbortSignal): Promise<MincoLightStatus> {
    return apiClient.get<MincoLightStatus>(API_ENDPOINTS.MINCO_STATUS, signal);
  },

  /**
   * Set light on/off status
   */
  async setStatus(status: boolean, signal?: AbortSignal): Promise<{ success: boolean }> {
    const request: MincoLightSetRequest = { status };
    return apiClient.post<{ success: boolean }>(
      API_ENDPOINTS.MINCO_STATUS,
      request,
      signal
    );
  },

  /**
   * Play custom pattern on light
   */
  async playPattern(
    firstValue: boolean,
    pattern: number[],
    signal?: AbortSignal
  ): Promise<{ success: boolean }> {
    const request: MincoPatternRequest = { firstValue, pattern };
    return apiClient.post<{ success: boolean }>(
      API_ENDPOINTS.MINCO_PATTERN,
      request,
      signal
    );
  },

  /**
   * Play morse code pattern
   */
  async playMorse(morse: string, signal?: AbortSignal): Promise<{ success: boolean }> {
    const request: MincoMorseRequest = { morse };
    return apiClient.post<{ success: boolean }>(
      API_ENDPOINTS.MINCO_MORSE,
      request,
      signal
    );
  }
};