// Frontend types for real-time WebSocket communication

// Match backend event types for type safety
export type DeviceType = 'minco' | 'milamp';

export interface MincoLightStatus {
  status: boolean;
}

export interface MiLampColor {
  mode: 'color' | 'temperature';
  rgb?: number;
  kelvin?: number;
}

export interface MiLampStatus {
  power: boolean;
  brightness: number;
  color: MiLampColor;
}

// WebSocket event types (matching backend)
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

// Connection states
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error' | 'reconnecting';

export interface ConnectionState {
  status: ConnectionStatus;
  connectedAt?: number;
  lastEventAt?: number;
  reconnectAttempts: number;
  error?: string;
}

// Event listener types
export type EventCallback<T = WebSocketEvent> = (event: T) => void;
export type ConnectionCallback = (state: ConnectionState) => void;

// WebSocket service configuration
export interface WebSocketConfig {
  url: string;
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
}