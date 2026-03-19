// Enhanced Mi Lamp hook with WebSocket real-time updates

import { useCallback, useEffect, useState } from 'react';
import type { MiLampStatus, MiLampColorMode, LightControlState } from '../types/lights';
import { miLampService } from '../services';
import { useApi } from './useApi';
import { useDeviceRealtime } from './useWebSocket';
import { DEFAULTS } from '../utils/constants';

export function useMiLamp() {
  const [status, setStatus] = useState<LightControlState<MiLampStatus>>({
    data: null,
    loading: false,
    error: null
  });

  const statusApi = useApi<MiLampStatus>();
  const powerApi = useApi<{ success: boolean }>();
  const brightnessApi = useApi<{ success: boolean }>();
  const colorApi = useApi<{ success: boolean }>();

  // Real-time updates from WebSocket
  const realtimeUpdate = useDeviceRealtime<MiLampStatus>('milamp', (data, error) => {
    if (error) {
      console.warn('Mi Lamp real-time error:', error);
      return;
    }

    // Update local state with real-time data
    setStatus(prev => ({
      ...prev,
      data: data,
      error: null // Clear any previous errors when we get real-time data
    }));
  });

  // Load initial status (fallback or initial load)
  const loadStatus = useCallback(async () => {
    await statusApi.execute((signal) => miLampService.getStatus(signal));
  }, [statusApi.execute]);

  // Toggle power
  const togglePower = useCallback(async (power: boolean, smoothMs?: number) => {
    // Optimistic update
    if (status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? { ...prev.data, power } : null
      }));
    }

    await powerApi.execute((signal) => 
      miLampService.setPower(power, smoothMs, signal)
    );
    
    // If API call failed and we don't have real-time updates, refresh from server
    if (powerApi.error && !realtimeUpdate.data) {
      await loadStatus();
    }
  }, [powerApi.execute, powerApi.error, loadStatus, status.data, realtimeUpdate.data]);

  // Set brightness
  const setBrightness = useCallback(async (brightness: number, smoothMs?: number) => {
    console.log('useMiLamp setBrightness called:', { brightness, smoothMs });
    
    // Optimistic update
    if (status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? { ...prev.data, brightness } : null
      }));
    }

    try {
      await brightnessApi.execute((signal) => 
        miLampService.setBrightness(brightness, smoothMs, signal)
      );
      
      console.log('useMiLamp setBrightness API call completed:', { 
        error: brightnessApi.error,
        loading: brightnessApi.loading
      });
      
    } catch (error) {
      console.error('useMiLamp setBrightness error:', error);
      // Revert optimistic update on error if no real-time data
      if (!realtimeUpdate.data) {
        await loadStatus();
      }
    }
  }, [brightnessApi.execute, brightnessApi.error, status.data, loadStatus, realtimeUpdate.data]);

  // Set color (RGB)
  const setColorRgb = useCallback(async (rgb: number, smoothMs?: number) => {
    // Optimistic update
    if (status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? {
          ...prev.data,
          color: { mode: 'color', rgb }
        } : null
      }));
    }

    await colorApi.execute((signal) => 
      miLampService.setColorRgb(rgb, smoothMs, signal)
    );
    
    // If API call failed and we don't have real-time updates, refresh from server
    if (colorApi.error && !realtimeUpdate.data) {
      await loadStatus();
    }
  }, [colorApi.execute, colorApi.error, status.data, loadStatus, realtimeUpdate.data]);

  // Set color temperature (Kelvin)
  const setColorTemperature = useCallback(async (kelvin: number, smoothMs?: number) => {
    // Optimistic update
    if (status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? {
          ...prev.data,
          color: { mode: 'temperature', kelvin }
        } : null
      }));
    }

    await colorApi.execute((signal) => 
      miLampService.setColorTemperature(kelvin, smoothMs, signal)
    );
    
    // If API call failed and we don't have real-time updates, refresh from server
    if (colorApi.error && !realtimeUpdate.data) {
      await loadStatus();
    }
  }, [colorApi.execute, colorApi.error, status.data, loadStatus, realtimeUpdate.data]);

  // Set color using color mode object
  const setColor = useCallback(async (color: MiLampColorMode, smoothMs?: number) => {
    // Optimistic update
    if (status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? { ...prev.data, color } : null
      }));
    }

    await colorApi.execute((signal) => 
      miLampService.setColor(color, smoothMs, signal)
    );
    
    // If API call failed and we don't have real-time updates, refresh from server
    if (colorApi.error && !realtimeUpdate.data) {
      await loadStatus();
    }
  }, [colorApi.execute, colorApi.error, status.data, loadStatus, realtimeUpdate.data]);

  // Update combined status (prioritize real-time data)
  useEffect(() => {
    const hasRealtimeData = realtimeUpdate.data && realtimeUpdate.timestamp > 0;
    
    setStatus({
      data: hasRealtimeData ? realtimeUpdate.data : statusApi.data,
      loading: statusApi.loading || powerApi.loading || brightnessApi.loading || colorApi.loading,
      error: realtimeUpdate.error || statusApi.error || powerApi.error || brightnessApi.error || colorApi.error
    });
  }, [
    realtimeUpdate.data, realtimeUpdate.timestamp, realtimeUpdate.error,
    statusApi.data, statusApi.loading, statusApi.error,
    powerApi.loading, powerApi.error,
    brightnessApi.loading, brightnessApi.error,
    colorApi.loading, colorApi.error
  ]);

  // Load initial data on mount only if no real-time data available
  useEffect(() => {
    // Only load initial status if we don't have real-time data
    if (!realtimeUpdate.data || realtimeUpdate.timestamp === 0) {
      loadStatus();
    }
  }, [loadStatus, realtimeUpdate.data, realtimeUpdate.timestamp]);

  return {
    // Status properties
    power: status.data?.power ?? false,
    brightness: status.data?.brightness ?? DEFAULTS.MI_LAMP_BRIGHTNESS,
    color: status.data?.color ?? { mode: 'color', rgb: DEFAULTS.MI_LAMP_COLOR },
    loading: status.loading,
    error: status.error,
    
    // Real-time status
    isRealtime: realtimeUpdate.timestamp > 0,
    lastUpdate: realtimeUpdate.timestamp,
    
    // Actions
    togglePower,
    setBrightness,
    setColorRgb,
    setColorTemperature,
    setColor,
    refresh: loadStatus
  };
}