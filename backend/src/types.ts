// Core types for real-time polling and WebSocket system

import type { MiLampColor } from './mi.js';

// Device state types
export interface MincoLightStatus {
  status: boolean;
}

export interface MiLampStatus {
  power: boolean;
  brightness: number;
  color: MiLampColor;
}

// Device identifiers
export type DeviceType = 'minco' | 'milamp';

// Polling configuration
export interface PollingConfig {
  baseInterval: number;
  minInterval: number;
  maxInterval: number;
  retryDelay: number;
  maxConsecutiveErrors: number;
}

// Device state with metadata
export interface DeviceState<T = any> {
  device: DeviceType;
  data: T;
  timestamp: number;
  error?: string;
  isHealthy: boolean;
}

// Polling metrics for adaptive timing
export interface PollingMetrics {
  averageResponseTime: number;
  consecutiveErrors: number;
  successCount: number;
  errorCount: number;
  lastSuccessTime: number;
  currentInterval: number;
}

// WebSocket event types
export type DeviceStateEvent = {
  type: 'device_state_change';
  device: DeviceType;
  timestamp: number;
  data: MincoLightStatus | MiLampStatus;
  error?: string;
};

export type SystemEvent = {
  type: 'polling_status' | 'connection_status';
  device: DeviceType | 'system';
  timestamp: number;
  data: {
    status: 'connected' | 'disconnected' | 'error' | 'healthy' | 'unhealthy';
    interval?: number;
    message?: string;
    metrics?: Partial<PollingMetrics>;
    clientCount?: number;
  };
};

export type OperationEvent = {
  type: 'morse_operation' | 'pattern_operation';
  device: 'minco';
  status: 'started' | 'completed' | 'failed';
  timestamp: number;
  data?: {
    operation: string;
    duration?: number;
  };
};

export type WebSocketEvent = DeviceStateEvent | SystemEvent | OperationEvent;

// Connection state
export interface ConnectionState {
  connected: boolean;
  connectedAt?: number | undefined;
  lastPingAt?: number | undefined;
  clientCount: number;
}

// Device polling interface
export interface DevicePoller<T = any> {
  readonly deviceType: DeviceType;
  readonly config: PollingConfig;
  readonly metrics: PollingMetrics;
  readonly isRunning: boolean;
  
  start(): Promise<void>;
  stop(): Promise<void>;
  poll(): Promise<DeviceState<T>>;
  updateConfig(config: Partial<PollingConfig>): void;
  getHealth(): boolean;
}

// Event emitter interface for decoupled communication
export interface EventEmitter {
  emit(event: string, data: any): void;
  on(event: string, listener: (data: any) => void): () => void;
  off(event: string, listener: (data: any) => void): void;
  removeAllListeners(event?: string): void;
}