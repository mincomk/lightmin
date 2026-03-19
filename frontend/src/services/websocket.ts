// WebSocket service with auto-reconnection and event management

import type {
  WebSocketEvent,
  DeviceStateEvent,
  SystemEvent,
  OperationEvent,
  ConnectionState,
  ConnectionStatus,
  EventCallback,
  ConnectionCallback,
  WebSocketConfig
} from '../types/realtime';

export class WebSocketService {
  private config: WebSocketConfig;
  private ws: WebSocket | null = null;
  private connectionState: ConnectionState;
  private eventListeners = new Map<string, Set<EventCallback>>();
  private connectionListeners = new Set<ConnectionCallback>();
  private reconnectTimeout: number | null = null;
  private heartbeatInterval: number | null = null;
  private isManuallyDisconnected = false;

  constructor(config: Partial<WebSocketConfig> = {}) {
    // Determine the correct WebSocket URL based on environment
    const getWebSocketUrl = (): string => {
      // If URL is explicitly provided in config, use it
      if (config.url) {
        return config.url;
      }

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.hostname;
      
      // In development, connect directly to backend port
      if (import.meta.env.DEV) {
        return `${protocol}//${host}:10308/ws`;
      }
      
      // In production, use nginx proxy WebSocket endpoint
      const port = window.location.port;
      const fullHost = port ? `${host}:${port}` : host;
      return `${protocol}//${fullHost}/api/ws`;
    };
    
    this.config = {
      url: getWebSocketUrl(),
      reconnectInterval: 1000,
      maxReconnectAttempts: 10,
      heartbeatInterval: 30000,
      ...config
    };

    this.connectionState = {
      status: 'disconnected',
      reconnectAttempts: 0
    };
  }

  // Public API
  async connect(): Promise<void> {
    if (this.isConnected() || this.isConnecting()) {
      return;
    }

    this.isManuallyDisconnected = false;
    await this._connect();
  }

  disconnect(): void {
    this.isManuallyDisconnected = true;
    this._cleanup();
    this._updateConnectionState('disconnected');
  }

  // Reset connection state and force reconnect
  forceReconnect(): void {
    console.log('[WebSocket] Force reconnecting...');
    this.isManuallyDisconnected = false;
    this._cleanup();
    this._updateConnectionState('disconnected', undefined, {
      reconnectAttempts: 0
    });
    this._connect();
  }

  isConnected(): boolean {
    return this.connectionState.status === 'connected';
  }

  isConnecting(): boolean {
    return this.connectionState.status === 'connecting' || this.connectionState.status === 'reconnecting';
  }

  getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  // Event subscription
  on<T extends WebSocketEvent = WebSocketEvent>(
    eventType: T['type'] | 'all',
    callback: EventCallback<T>
  ): () => void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set());
    }

    this.eventListeners.get(eventType)!.add(callback as EventCallback);

    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(eventType);
      if (listeners) {
        listeners.delete(callback as EventCallback);
        if (listeners.size === 0) {
          this.eventListeners.delete(eventType);
        }
      }
    };
  }

  // Connection state subscription
  onConnectionChange(callback: ConnectionCallback): () => void {
    this.connectionListeners.add(callback);

    // Return unsubscribe function
    return () => {
      this.connectionListeners.delete(callback);
    };
  }

  // Device-specific event subscriptions
  onDeviceStateChange(device: 'minco' | 'milamp' | 'all', callback: EventCallback<DeviceStateEvent>): () => void {
    return this.on('device_state_change', (event: DeviceStateEvent) => {
      if (device === 'all' || event.device === device) {
        callback(event);
      }
    });
  }

  onSystemEvent(callback: EventCallback<SystemEvent>): () => void {
    const unsubPolling = this.on('polling_status', callback);
    const unsubConnection = this.on('connection_status', callback);
    
    return () => {
      unsubPolling();
      unsubConnection();
    };
  }

  onOperationEvent(callback: EventCallback<OperationEvent>): () => void {
    const unsubMorse = this.on('morse_operation', callback);
    const unsubPattern = this.on('pattern_operation', callback);

    return () => {
      unsubMorse();
      unsubPattern();
    };
  }

  // Private implementation
  private async _connect(): Promise<void> {
    this._updateConnectionState('connecting');

    try {
      console.log(`[WebSocket] Attempting to connect to: ${this.config.url}`);
      this.ws = new WebSocket(this.config.url);
      
      this.ws.onopen = this._handleOpen.bind(this);
      this.ws.onmessage = this._handleMessage.bind(this);
      this.ws.onclose = this._handleClose.bind(this);
      this.ws.onerror = this._handleError.bind(this);

    } catch (error) {
      console.error('[WebSocket] Failed to create WebSocket connection:', error);
      this._updateConnectionState('error', (error as Error).message);
      this._scheduleReconnect();
    }
  }

  private _handleOpen(_event: Event): void {
    console.log('[WebSocket] Connected successfully');
    
    this._updateConnectionState('connected', undefined, {
      connectedAt: Date.now(),
      reconnectAttempts: 0
    });

    this._startHeartbeat();
  }

  private _handleMessage(event: MessageEvent): void {
    try {
      const wsEvent: WebSocketEvent = JSON.parse(event.data);
      
      this._updateConnectionState(this.connectionState.status, undefined, {
        lastEventAt: Date.now()
      });

      // Emit to specific event listeners
      this._emitEvent(wsEvent.type, wsEvent);
      
      // Emit to 'all' event listeners
      this._emitEvent('all', wsEvent);

    } catch (error) {
      console.error('Error parsing WebSocket message:', error, event.data);
    }
  }

  private _handleClose(event: CloseEvent): void {
    console.log(`[WebSocket] Disconnected: code=${event.code}, reason="${event.reason}"`);
    
    this._cleanup();

    if (!this.isManuallyDisconnected) {
      this._updateConnectionState('disconnected');
      this._scheduleReconnect();
    } else {
      this._updateConnectionState('disconnected');
    }
  }

  private _handleError(_event: Event): void {
    console.error('[WebSocket] Connection error occurred');
    this._updateConnectionState('error', 'WebSocket connection error');
  }

  private _cleanup(): void {
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onclose = null;
      this.ws.onerror = null;
      
      if (this.ws.readyState === WebSocket.OPEN) {
        this.ws.close();
      }
      
      this.ws = null;
    }

    this._stopHeartbeat();

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  private _scheduleReconnect(): void {
    if (this.isManuallyDisconnected || this.connectionState.reconnectAttempts >= this.config.maxReconnectAttempts) {
      console.log('[WebSocket] Max reconnection attempts reached or manually disconnected');
      return;
    }

    const attempt = this.connectionState.reconnectAttempts + 1;
    const delay = Math.min(this.config.reconnectInterval * Math.pow(2, attempt - 1), 30000);

    console.log(`[WebSocket] Scheduling reconnection attempt ${attempt}/${this.config.maxReconnectAttempts} in ${delay}ms`);

    this._updateConnectionState('reconnecting', undefined, {
      reconnectAttempts: attempt
    });

    this.reconnectTimeout = setTimeout(() => {
      this._connect();
    }, delay);
  }

  private _startHeartbeat(): void {
    this._stopHeartbeat();
    
    this.heartbeatInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, this.config.heartbeatInterval);
  }

  private _stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private _emitEvent(eventType: string, event: WebSocketEvent): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error(`Error in WebSocket event listener for ${eventType}:`, error);
        }
      });
    }
  }

  private _updateConnectionState(
    status: ConnectionStatus,
    error?: string,
    updates: Partial<ConnectionState> = {}
  ): void {
    const prevState = this.connectionState;
    
    this.connectionState = {
      ...this.connectionState,
      status,
      error,
      ...updates
    };

    // Notify connection listeners if status changed
    if (prevState.status !== status) {
      this.connectionListeners.forEach(callback => {
        try {
          callback(this.connectionState);
        } catch (error) {
          console.error('Error in connection state listener:', error);
        }
      });
    }
  }
}

// Singleton instance for the application
export const webSocketService = new WebSocketService();

// Auto-connect when module loads
if (typeof window !== 'undefined') {
  // Start connection after a short delay to allow app initialization
  setTimeout(() => {
    webSocketService.connect().catch(error => {
      console.error('Failed to establish initial WebSocket connection:', error);
    });
  }, 1000);
}