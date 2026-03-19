import { useCallback, useEffect, useState } from 'react';
import type { MiLampStatus, MiLampColorMode, LightControlState } from '../types/lights';
import { miLampService } from '../services';
import { useApi } from './useApi';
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

  // Load initial status
  const loadStatus = useCallback(async () => {
    await statusApi.execute((signal) => miLampService.getStatus(signal));
  }, [statusApi.execute]);

  // Toggle power
  const togglePower = useCallback(async (power: boolean, smoothMs?: number) => {
    await powerApi.execute((signal) => 
      miLampService.setPower(power, smoothMs, signal)
    );
    
    // Refresh status after successful change
    if (!powerApi.error) {
      await loadStatus();
    }
  }, [powerApi.execute, powerApi.error, loadStatus]);

  // Set brightness
  const setBrightness = useCallback(async (brightness: number, smoothMs?: number) => {
    console.log('useMiLamp setBrightness called:', { brightness, smoothMs });
    try {
      await brightnessApi.execute((signal) => 
        miLampService.setBrightness(brightness, smoothMs, signal)
      );
      
      console.log('useMiLamp setBrightness API call completed:', { 
        error: brightnessApi.error,
        loading: brightnessApi.loading
      });
      
      // Update local state immediately for better UX
      if (!brightnessApi.error && status.data) {
        console.log('useMiLamp setBrightness updating local state');
        setStatus(prev => ({
          ...prev,
          data: prev.data ? { ...prev.data, brightness } : null
        }));
      }
    } catch (error) {
      console.error('useMiLamp setBrightness error:', error);
    }
  }, [brightnessApi.execute, brightnessApi.error, status.data]);

  // Set color (RGB)
  const setColorRgb = useCallback(async (rgb: number, smoothMs?: number) => {
    await colorApi.execute((signal) => 
      miLampService.setColorRgb(rgb, smoothMs, signal)
    );
    
    // Update local state immediately
    if (!colorApi.error && status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? {
          ...prev.data,
          color: { mode: 'color', rgb }
        } : null
      }));
    }
  }, [colorApi.execute, colorApi.error, status.data]);

  // Set color temperature (Kelvin)
  const setColorTemperature = useCallback(async (kelvin: number, smoothMs?: number) => {
    await colorApi.execute((signal) => 
      miLampService.setColorTemperature(kelvin, smoothMs, signal)
    );
    
    // Update local state immediately
    if (!colorApi.error && status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? {
          ...prev.data,
          color: { mode: 'temperature', kelvin }
        } : null
      }));
    }
  }, [colorApi.execute, colorApi.error, status.data]);

  // Set color using color mode object
  const setColor = useCallback(async (color: MiLampColorMode, smoothMs?: number) => {
    await colorApi.execute((signal) => 
      miLampService.setColor(color, smoothMs, signal)
    );
    
    // Update local state immediately
    if (!colorApi.error && status.data) {
      setStatus(prev => ({
        ...prev,
        data: prev.data ? { ...prev.data, color } : null
      }));
    }
  }, [colorApi.execute, colorApi.error, status.data]);

  // Update combined status
  useEffect(() => {
    setStatus({
      data: statusApi.data,
      loading: statusApi.loading || powerApi.loading || brightnessApi.loading || colorApi.loading,
      error: statusApi.error || powerApi.error || brightnessApi.error || colorApi.error
    });
  }, [
    statusApi.data, statusApi.loading, statusApi.error,
    powerApi.loading, powerApi.error,
    brightnessApi.loading, brightnessApi.error,
    colorApi.loading, colorApi.error
  ]);

  // Load initial data on mount
  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  return {
    // Status properties
    power: status.data?.power ?? false,
    brightness: status.data?.brightness ?? DEFAULTS.MI_LAMP_BRIGHTNESS,
    color: status.data?.color ?? { mode: 'color', rgb: DEFAULTS.MI_LAMP_COLOR },
    loading: status.loading,
    error: status.error,
    
    // Actions
    togglePower,
    setBrightness,
    setColorRgb,
    setColorTemperature,
    setColor,
    refresh: loadStatus
  };
}