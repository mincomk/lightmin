import type { AllLightsStatus } from '../types/lights';
import { apiClient } from './api';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Unified lights API service
 */
export const lightsService = {
  /**
   * Get status of all lights
   */
  async getAllStatus(signal?: AbortSignal): Promise<AllLightsStatus> {
    return apiClient.get<AllLightsStatus>(API_ENDPOINTS.ALL_LIGHTS, signal);
  }
};

// Re-export individual services
export { mincoLightService } from './mincoLight';
export { miLampService } from './miLamp';