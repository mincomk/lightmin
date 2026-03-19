// Enhanced Minco Light hook with WebSocket real-time updates and operation tracking

import { useCallback, useEffect, useState } from 'react';
import type { MincoLightStatus, LightControlState } from '../types/lights';
import { mincoLightService } from '../services';
import { useApi } from './useApi';
import { useDeviceRealtime, useOperationEvents } from './useWebSocket';

export function useMincoLight() {
  const [status, setStatus] = useState<LightControlState<MincoLightStatus>>({
    data: null,
    loading: false,
    error: null
  });

  const statusApi = useApi<MincoLightStatus>();
  const toggleApi = useApi<{ success: boolean }>();

  // Real-time updates from WebSocket
  const realtimeUpdate = useDeviceRealtime<MincoLightStatus>('minco', (data, error) => {
    if (error) {
      console.warn('Minco Light real-time error:', error);
      return;
    }

    // Update local state with real-time data
    setStatus(prev => ({
      ...prev,
      data: data,
      error: null // Clear any previous errors when we get real-time data
    }));
  });

  // Track ongoing operations (morse/pattern)
  const activeOperations = useOperationEvents();

  // Load initial status (fallback or initial load)
  const loadStatus = useCallback(async () => {
    await statusApi.execute((signal) => mincoLightService.getStatus(signal));
  }, [statusApi.execute]);

  // Toggle light status
  const toggleLight = useCallback(async (newStatus: boolean) => {
    // Optimistic update
    if (status.data) {
      setStatus(prev => ({
        ...prev,
        data: { status: newStatus }
      }));
    }

    await toggleApi.execute((signal) => 
      mincoLightService.setStatus(newStatus, signal)
    );
    
    // If API call failed and we don't have real-time updates, refresh from server
    if (toggleApi.error && !realtimeUpdate.data) {
      await loadStatus();
    }
  }, [toggleApi.execute, toggleApi.error, loadStatus, status.data, realtimeUpdate.data]);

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

  // Update combined status (prioritize real-time data)
  useEffect(() => {
    const hasRealtimeData = realtimeUpdate.data && realtimeUpdate.timestamp > 0;
    
    // Determine if any operations are running
    const isOperationActive = activeOperations.morse || activeOperations.pattern;
    
    setStatus({
      data: hasRealtimeData ? realtimeUpdate.data : statusApi.data,
      loading: (statusApi.loading || toggleApi.loading) && !isOperationActive,
      error: realtimeUpdate.error || statusApi.error || toggleApi.error
    });
  }, [
    realtimeUpdate.data, realtimeUpdate.timestamp, realtimeUpdate.error,
    statusApi.data, statusApi.loading, statusApi.error, 
    toggleApi.loading, toggleApi.error,
    activeOperations.morse, activeOperations.pattern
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
    status: status.data?.status ?? false,
    loading: status.loading,
    error: status.error,
    
    // Real-time status
    isRealtime: realtimeUpdate.timestamp > 0,
    lastUpdate: realtimeUpdate.timestamp,
    
    // Operation status
    isOperationActive: activeOperations.morse || activeOperations.pattern,
    activeOperations: activeOperations,
    
    // Actions
    toggleLight,
    playMorse,
    playPattern,
    refresh: loadStatus
  };
}