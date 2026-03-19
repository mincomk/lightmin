import type {
    MiLampStatus,
    MiLampPowerRequest,
    MiLampBrightnessRequest,
    MiLampColorRequest,
    MiLampColorMode
} from '../types/lights';
import { apiClient } from './api';
import { API_ENDPOINTS } from '../utils/constants';

/**
 * Mi Lamp API service
 */
export const miLampService = {
    /**
     * Get complete lamp status (power, brightness, color)
     */
    async getStatus(signal?: AbortSignal): Promise<MiLampStatus> {
        return apiClient.get<MiLampStatus>(API_ENDPOINTS.MI_LAMP_STATUS, signal);
    },

    /**
     * Get current power status
     */
    async getPower(signal?: AbortSignal): Promise<{ power: boolean }> {
        return apiClient.get<{ power: boolean }>(API_ENDPOINTS.MI_LAMP_POWER, signal);
    },

    /**
     * Set power on/off
     */
    async setPower(
        power: boolean,
        smoothMs?: number,
        signal?: AbortSignal
    ): Promise<{ success: boolean }> {
        const request: MiLampPowerRequest = { power };
        if (smoothMs !== undefined) {
            request.smoothMs = smoothMs;
        }
        return apiClient.post<{ success: boolean }>(
            API_ENDPOINTS.MI_LAMP_POWER,
            request,
            signal
        );
    },

    /**
     * Get current brightness
     */
    async getBrightness(signal?: AbortSignal): Promise<{ brightness: number }> {
        return apiClient.get<{ brightness: number }>(API_ENDPOINTS.MI_LAMP_BRIGHTNESS, signal);
    },

    /**
     * Set brightness (0-100)
     */
    async setBrightness(
        brightness: number,
        smoothMs?: number,
        signal?: AbortSignal
    ): Promise<{ success: boolean }> {
        const request: MiLampBrightnessRequest = { brightness: Math.trunc(brightness) };
        if (smoothMs !== undefined) {
            request.smoothMs = smoothMs;
        }
        return apiClient.post<{ success: boolean }>(
            API_ENDPOINTS.MI_LAMP_BRIGHTNESS,
            request,
            signal
        );
    },

    /**
     * Get current color/temperature
     */
    async getColor(signal?: AbortSignal): Promise<{ color: MiLampColorMode }> {
        return apiClient.get<{ color: MiLampColorMode }>(API_ENDPOINTS.MI_LAMP_COLOR, signal);
    },

    /**
     * Set color (RGB mode)
     */
    async setColorRgb(
        rgb: number,
        smoothMs?: number,
        signal?: AbortSignal
    ): Promise<{ success: boolean }> {
        const request: MiLampColorRequest = {
            mode: 'color',
            rgb
        };
        if (smoothMs !== undefined) {
            request.smoothMs = smoothMs;
        }
        return apiClient.post<{ success: boolean }>(
            API_ENDPOINTS.MI_LAMP_COLOR,
            request,
            signal
        );
    },

    /**
     * Set temperature (Kelvin mode)
     */
    async setColorTemperature(
        kelvin: number,
        smoothMs?: number,
        signal?: AbortSignal
    ): Promise<{ success: boolean }> {
        const request: MiLampColorRequest = {
            mode: 'temperature',
            kelvin
        };
        if (smoothMs !== undefined) {
            request.smoothMs = smoothMs;
        }
        return apiClient.post<{ success: boolean }>(
            API_ENDPOINTS.MI_LAMP_COLOR,
            request,
            signal
        );
    },

    /**
     * Set color using color mode object
     */
    async setColor(
        color: MiLampColorMode,
        smoothMs?: number,
        signal?: AbortSignal
    ): Promise<{ success: boolean }> {
        const request: MiLampColorRequest = { ...color };
        if (smoothMs !== undefined) {
            request.smoothMs = smoothMs;
        }
        return apiClient.post<{ success: boolean }>(
            API_ENDPOINTS.MI_LAMP_COLOR,
            request,
            signal
        );
    }
};
