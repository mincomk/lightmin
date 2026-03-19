import { useCallback, useEffect, useState } from 'react';
import type { MincoLightStatus, LightControlState } from '../types/lights';
import { mincoLightService } from '../services';
import { useApi } from './useApi';

export function useMincoLight() {
  const [status, setStatus] = useState<LightControlState<MincoLightStatus>>({
    data: null,
    loading: false,
    error: null
  });

  const statusApi = useApi<MincoLightStatus>();
  const toggleApi = useApi<{ success: boolean }>();

  // Load initial status
  const loadStatus = useCallback(async () => {
    await statusApi.execute((signal) => mincoLightService.getStatus(signal));
  }, [statusApi.execute]);

  // Toggle light status
  const toggleLight = useCallback(async (newStatus: boolean) => {
    await toggleApi.execute((signal) => 
      mincoLightService.setStatus(newStatus, signal)
    );
    
    // Refresh status after successful toggle
    if (!toggleApi.error) {
      await loadStatus();
    }
  }, [toggleApi.execute, toggleApi.error, loadStatus]);

  // Play morse code
  const playMorse = useCallback(async (morse: string) => {
    await toggleApi.execute((signal) => 
      mincoLightService.playMorse(morse, signal)
    );
  }, [toggleApi.execute]);

  // Play custom pattern
  const playPattern = useCallback(async (firstValue: boolean, pattern: number[]) => {
    await toggleApi.execute((signal) => 
      mincoLightService.playPattern(firstValue, pattern, signal)
    );
  }, [toggleApi.execute]);

  // Update combined status
  useEffect(() => {
    setStatus({
      data: statusApi.data,
      loading: statusApi.loading || toggleApi.loading,
      error: statusApi.error || toggleApi.error
    });
  }, [statusApi.data, statusApi.loading, statusApi.error, toggleApi.loading, toggleApi.error]);

  // Load initial data on mount
  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  return {
    status: status.data?.status ?? false,
    loading: status.loading,
    error: status.error,
    toggleLight,
    playMorse,
    playPattern,
    refresh: loadStatus
  };
}