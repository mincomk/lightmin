// Polling coordinator - orchestrates device pollers and WebSocket communication

import type { MincoLight } from './light.js';
import type { MiLamp } from './mi.js';
import { MincoLightPoller, MINCO_POLLING_CONFIG } from './minco-poller.js';
import { MiLampPoller, MI_LAMP_POLLING_CONFIG } from './milamp-poller.js';
import { SimpleEventEmitter } from './event-emitter.js';
import type { DevicePoller, DeviceType } from './types.js';

export class PollingCoordinator {
  private eventEmitter: SimpleEventEmitter;
  private pollers: Map<DeviceType, DevicePoller> = new Map();
  private isRunning = false;

  constructor() {
    this.eventEmitter = new SimpleEventEmitter();
  }

  // Initialize pollers for devices
  async initialize(mincoLight: MincoLight, miLamp: MiLamp): Promise<void> {
    console.log('Initializing polling coordinator...');

    // Create device pollers
    const mincoPoller = new MincoLightPoller(
      mincoLight,
      MINCO_POLLING_CONFIG,
      this.eventEmitter
    );

    const miLampPoller = new MiLampPoller(
      miLamp,
      MI_LAMP_POLLING_CONFIG,
      this.eventEmitter
    );

    this.pollers.set('minco', mincoPoller);
    this.pollers.set('milamp', miLampPoller);

    console.log('Polling coordinator initialized with', this.pollers.size, 'pollers');
  }

  // Start all pollers
  async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Polling coordinator already running');
      return;
    }

    console.log('Starting polling coordinator...');
    this.isRunning = true;

    // Start all pollers in parallel
    const startPromises = Array.from(this.pollers.values()).map(poller => poller.start());
    await Promise.all(startPromises);

    console.log('All pollers started successfully');

    // Emit system startup event
    this.eventEmitter.emit('polling_status', {
      type: 'polling_status',
      device: 'system' as any,
      timestamp: Date.now(),
      data: {
        status: 'connected',
        message: 'Polling coordinator started'
      }
    });
  }

  // Stop all pollers
  async stop(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    console.log('Stopping polling coordinator...');
    this.isRunning = false;

    // Stop all pollers in parallel
    const stopPromises = Array.from(this.pollers.values()).map(poller => poller.stop());
    await Promise.all(stopPromises);

    console.log('All pollers stopped');

    // Emit system shutdown event
    this.eventEmitter.emit('polling_status', {
      type: 'polling_status',
      device: 'system' as any,
      timestamp: Date.now(),
      data: {
        status: 'disconnected',
        message: 'Polling coordinator stopped'
      }
    });
  }

  // Get the event emitter for WebSocket integration
  getEventEmitter(): SimpleEventEmitter {
    return this.eventEmitter;
  }

  // Get poller for a specific device
  getPoller(deviceType: DeviceType): DevicePoller | undefined {
    return this.pollers.get(deviceType);
  }

  // Get polling status for all devices
  getPollingStatus(): Record<DeviceType, any> {
    const status: Record<DeviceType, any> = {} as Record<DeviceType, any>;

    this.pollers.forEach((poller, deviceType) => {
      status[deviceType] = {
        isRunning: poller.isRunning,
        metrics: poller.metrics,
        isHealthy: poller.getHealth(),
        config: poller.config
      };
    });

    return status;
  }

  // Notify about morse operation events
  notifyMorseOperation(operation: 'start' | 'complete' | 'failed'): void {
    const mincoPoller = this.pollers.get('minco') as MincoLightPoller;
    if (!mincoPoller) {
      return;
    }

    switch (operation) {
      case 'start':
        mincoPoller.notifyMorseComplete(false); // This will trigger appropriate handling
        break;
      case 'complete':
        mincoPoller.notifyMorseComplete(true);
        break;
      case 'failed':
        mincoPoller.notifyMorseComplete(false);
        break;
    }
  }

  // Notify about pattern operation events
  notifyPatternOperation(operation: 'start' | 'complete' | 'failed'): void {
    const mincoPoller = this.pollers.get('minco') as MincoLightPoller;
    if (!mincoPoller) {
      return;
    }

    switch (operation) {
      case 'start':
        mincoPoller.notifyPatternStart();
        break;
      case 'complete':
        mincoPoller.notifyPatternComplete(true);
        break;
      case 'failed':
        mincoPoller.notifyPatternComplete(false);
        break;
    }
  }

  // Update poller configuration
  updatePollerConfig(deviceType: DeviceType, configUpdate: Partial<any>): void {
    const poller = this.pollers.get(deviceType);
    if (poller) {
      poller.updateConfig(configUpdate);
      console.log(`Updated ${deviceType} poller configuration:`, configUpdate);
    }
  }

  // Get health status of all devices
  getHealthStatus(): Record<DeviceType, boolean> {
    const health: Record<DeviceType, boolean> = {} as Record<DeviceType, boolean>;

    this.pollers.forEach((poller, deviceType) => {
      health[deviceType] = poller.getHealth();
    });

    return health;
  }

  // Get detailed metrics for monitoring
  getMetrics(): Record<DeviceType, any> {
    const metrics: Record<DeviceType, any> = {} as Record<DeviceType, any>;

    this.pollers.forEach((poller, deviceType) => {
      metrics[deviceType] = {
        ...poller.metrics,
        health: poller.getHealth(),
        config: {
          baseInterval: poller.config.baseInterval,
          currentInterval: poller.metrics.currentInterval
        }
      };
    });

    return metrics;
  }

  // Check if coordinator is running
  get running(): boolean {
    return this.isRunning;
  }
}