// WebSocket manager for broadcasting device state changes

import type { FastifyInstance } from 'fastify';
import type { WebSocketEvent, ConnectionState } from './types.js';
import { SimpleEventEmitter } from './event-emitter.js';

export class WebSocketManager {
  private fastify: FastifyInstance;
  private eventEmitter: SimpleEventEmitter;
  private connections: Set<any> = new Set();
  private connectionState: ConnectionState;
  private pingInterval: NodeJS.Timeout | null = null;

  constructor(fastify: FastifyInstance, eventEmitter: SimpleEventEmitter) {
    this.fastify = fastify;
    this.eventEmitter = eventEmitter;
    this.connectionState = {
      connected: false,
      clientCount: 0
    };
  }

  async initialize(): Promise<void> {
    // Register WebSocket route
    const self = this;
    await this.fastify.register(async function (fastify) {
      fastify.get('/ws', { websocket: true }, (connection, req) => {
        console.log('New WebSocket connection established');
        
        self._handleNewConnection(connection);
      });
    });

    // Subscribe to device state changes
    this.eventEmitter.on('device_state_change', (event: WebSocketEvent) => {
      this._broadcast(event);
    });

    this.eventEmitter.on('polling_status', (event: WebSocketEvent) => {
      this._broadcast(event);
    });

    this.eventEmitter.on('morse_operation', (event: WebSocketEvent) => {
      this._broadcast(event);
    });

    this.eventEmitter.on('pattern_operation', (event: WebSocketEvent) => {
      this._broadcast(event);
    });

    // Start connection health monitoring
    this._startHealthMonitoring();

    console.log('WebSocket manager initialized');
  }

  private _handleNewConnection(connection: any): void {
    this.connections.add(connection);
    this._updateConnectionState();

    // Send initial connection confirmation
    this._sendToConnection(connection, {
      type: 'connection_status',
      device: 'system' as any,
      timestamp: Date.now(),
      data: {
        status: 'connected',
        message: 'WebSocket connection established',
        clientCount: this.connections.size
      }
    });

    // Handle connection close
    connection.on('close', () => {
      console.log('WebSocket connection closed');
      this.connections.delete(connection);
      this._updateConnectionState();
    });

    // Handle connection error
    connection.on('error', (error: Error) => {
      console.error('WebSocket connection error:', error);
      this.connections.delete(connection);
      this._updateConnectionState();
    });

    // Handle incoming messages (for future bidirectional communication)
    connection.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        this._handleClientMessage(connection, data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });
  }

  private _handleClientMessage(connection: any, data: any): void {
    // Handle ping/pong for connection health
    if (data.type === 'ping') {
      this._sendToConnection(connection, {
        type: 'connection_status',
        device: 'system' as any,
        timestamp: Date.now(),
        data: {
          status: 'connected',
          message: 'pong'
        }
      });
    }
    
    // Future: Handle device subscription requests, etc.
  }

  private _broadcast(event: WebSocketEvent): void {
    if (this.connections.size === 0) {
      return;
    }

    const message = JSON.stringify(event);
    const deadConnections: any[] = [];

    this.connections.forEach(connection => {
      try {
        if (connection.readyState === 1) { // WebSocket.OPEN
          connection.send(message);
        } else {
          deadConnections.push(connection);
        }
      } catch (error) {
        console.error('Error broadcasting to WebSocket connection:', error);
        deadConnections.push(connection);
      }
    });

    // Clean up dead connections
    deadConnections.forEach(connection => {
      this.connections.delete(connection);
    });

    if (deadConnections.length > 0) {
      this._updateConnectionState();
    }
  }

  private _sendToConnection(connection: any, event: WebSocketEvent): void {
    try {
      if (connection.readyState === 1) { // WebSocket.OPEN
        connection.send(JSON.stringify(event));
      }
    } catch (error) {
      console.error('Error sending to WebSocket connection:', error);
      this.connections.delete(connection);
      this._updateConnectionState();
    }
  }

  private _updateConnectionState(): void {
    const wasConnected = this.connectionState.connected;
    const clientCount = this.connections.size;
    
    this.connectionState = {
      connected: clientCount > 0,
      connectedAt: clientCount > 0 && !wasConnected ? Date.now() : (this.connectionState.connectedAt || undefined),
      lastPingAt: Date.now(),
      clientCount
    };

    if (wasConnected !== this.connectionState.connected) {
      console.log(`WebSocket state changed: ${clientCount} clients connected`);
      
      // Emit connection state change
      this.eventEmitter.emit('connection_status', {
        type: 'connection_status',
        device: 'system' as any,
        timestamp: Date.now(),
        data: {
          status: this.connectionState.connected ? 'connected' : 'disconnected',
          message: `${clientCount} clients connected`
        }
      });
    }
  }

  private _startHealthMonitoring(): void {
    this.pingInterval = setInterval(() => {
      if (this.connections.size > 0) {
        this._broadcast({
          type: 'connection_status',
          device: 'system' as any,
          timestamp: Date.now(),
          data: {
            status: 'healthy',
            message: 'health_check',
            clientCount: this.connections.size
          }
        });
      }
    }, 30000); // Ping every 30 seconds
  }

  getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  getClientCount(): number {
    return this.connections.size;
  }

  async shutdown(): Promise<void> {
    console.log('Shutting down WebSocket manager');
    
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }

    // Close all connections gracefully
    this.connections.forEach(connection => {
      try {
        connection.close(1000, 'Server shutdown');
      } catch (error) {
        console.error('Error closing WebSocket connection:', error);
      }
    });

    this.connections.clear();
    this._updateConnectionState();
  }
}