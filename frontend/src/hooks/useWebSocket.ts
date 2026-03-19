// React hook for WebSocket connection management and real-time events

import { useEffect, useRef, useState, useCallback } from 'react';
import { webSocketService } from '../services/websocket';
import type {
  ConnectionState,
  WebSocketEvent,
  DeviceStateEvent,
  DeviceType
} from '../types/realtime';

// Hook for WebSocket connection state
export function useWebSocketConnection() {
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    webSocketService.getConnectionState()
  );

  useEffect(() => {
    // Subscribe to connection state changes
    const unsubscribe = webSocketService.onConnectionChange(setConnectionState);

    // Get initial state
    setConnectionState(webSocketService.getConnectionState());

    return unsubscribe;
  }, []);

  const connect = useCallback(() => {
    webSocketService.connect().catch(error => {
      console.error('Failed to connect WebSocket:', error);
    });
  }, []);

  const disconnect = useCallback(() => {
    webSocketService.disconnect();
  }, []);

  return {
    connectionState,
    connect,
    disconnect,
    isConnected: webSocketService.isConnected(),
    isConnecting: webSocketService.isConnecting()
  };
}

// Hook for subscribing to real-time device state changes
export function useDeviceRealtime<T = any>(
  device: DeviceType | 'all',
  onStateChange?: (data: T, error?: string) => void
) {
  const [lastUpdate, setLastUpdate] = useState<{
    data: T | null;
    timestamp: number;
    error?: string;
  }>({
    data: null,
    timestamp: 0
  });

  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  useEffect(() => {
    const unsubscribe = webSocketService.onDeviceStateChange(
      device,
      (event: DeviceStateEvent) => {
        const update = {
          data: event.data as T,
          timestamp: event.timestamp,
          error: event.error
        };

        setLastUpdate(update);

        // Call external callback if provided
        if (onStateChangeRef.current) {
          onStateChangeRef.current(update.data, update.error);
        }
      }
    );

    return unsubscribe;
  }, [device]);

  return lastUpdate;
}

// Hook for real-time events with filtering
export function useWebSocketEvents<T extends WebSocketEvent = WebSocketEvent>(
  eventType: T['type'] | 'all',
  filter?: (event: T) => boolean
) {
  const [events, setEvents] = useState<T[]>([]);
  const [lastEvent, setLastEvent] = useState<T | null>(null);

  useEffect(() => {
    const unsubscribe = webSocketService.on(eventType, (event: T) => {
      if (!filter || filter(event)) {
        setLastEvent(event);
        setEvents(prev => [...prev.slice(-99), event]); // Keep last 100 events
      }
    });

    return unsubscribe;
  }, [eventType, filter]);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  return {
    events,
    lastEvent,
    clearEvents,
    count: events.length
  };
}

// Hook for operation events (morse/pattern)
export function useOperationEvents() {
  const [activeOperations, setActiveOperations] = useState<{
    morse: boolean;
    pattern: boolean;
  }>({
    morse: false,
    pattern: false
  });

  useEffect(() => {
    const unsubscribe = webSocketService.onOperationEvent((event) => {
      if (event.type === 'morse_operation') {
        setActiveOperations(prev => ({
          ...prev,
          morse: event.status === 'started'
        }));
      } else if (event.type === 'pattern_operation') {
        setActiveOperations(prev => ({
          ...prev,
          pattern: event.status === 'started'
        }));
      }
    });

    return unsubscribe;
  }, []);

  return activeOperations;
}

// Hook for connection health monitoring
export function useConnectionHealth() {
  const { connectionState } = useWebSocketConnection();
  const [healthMetrics, setHealthMetrics] = useState({
    isHealthy: false,
    lastEventTime: 0,
    reconnectAttempts: 0,
    uptime: 0
  });

  useEffect(() => {
    const updateMetrics = () => {
      const now = Date.now();
      const isHealthy = connectionState.status === 'connected';
      const uptime = connectionState.connectedAt ? now - connectionState.connectedAt : 0;

      setHealthMetrics({
        isHealthy,
        lastEventTime: connectionState.lastEventAt || 0,
        reconnectAttempts: connectionState.reconnectAttempts,
        uptime
      });
    };

    updateMetrics();

    // Update metrics every 5 seconds
    const interval = setInterval(updateMetrics, 5000);

    return () => clearInterval(interval);
  }, [connectionState]);

  return healthMetrics;
}