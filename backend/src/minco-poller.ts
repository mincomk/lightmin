// Minco Light specific adaptive poller

import { AdaptivePoller } from './adaptive-poller.js';
import type { MincoLight } from './light.js';
import type { DeviceState, MincoLightStatus, PollingConfig } from './types.js';
import { SimpleEventEmitter } from './event-emitter.js';

export class MincoLightPoller extends AdaptivePoller<MincoLightStatus> {
  private mincoLight: MincoLight;
  private lastKnownState: boolean | null = null;

  constructor(
    mincoLight: MincoLight,
    config: PollingConfig,
    eventEmitter: SimpleEventEmitter
  ) {
    super('minco', config, eventEmitter);
    this.mincoLight = mincoLight;
  }

  async poll(): Promise<DeviceState<MincoLightStatus>> {
    const timestamp = Date.now();
    
    try {
      const status = await this.mincoLight.status();
      const deviceState: DeviceState<MincoLightStatus> = {
        device: 'minco',
        data: { status },
        timestamp,
        isHealthy: true
      };

      // Check if state actually changed
      if (this.lastKnownState !== status) {
        console.log(`[${this.deviceType}] State changed: ${this.lastKnownState} → ${status}`);
        this.lastKnownState = status;
      }

      return deviceState;

    } catch (error) {
      const errorMessage = (error as Error).message;
      
      // Check if this is a "morse in progress" error
      const isMorseActive = errorMessage.includes('morse') || 
                           errorMessage.includes('busy') ||
                           errorMessage.includes('pattern');

      if (isMorseActive) {
        console.log(`[${this.deviceType}] Morse/pattern operation in progress, will retry`);
        
        // Emit operation status if not already emitted
        this.eventEmitter.emit('morse_operation', {
          type: 'morse_operation',
          device: 'minco',
          status: 'started',
          timestamp,
          data: { operation: 'unknown' }
        });
      }

      const deviceState: DeviceState<MincoLightStatus> = {
        device: 'minco',
        data: { status: this.lastKnownState || false },
        timestamp,
        error: errorMessage,
        isHealthy: !isMorseActive // Morse operations are not health issues
      };

      return deviceState;
    }
  }

  // Method to notify when morse operation completes
  notifyMorseComplete(success: boolean): void {
    this.eventEmitter.emit('morse_operation', {
      type: 'morse_operation',
      device: 'minco',
      status: success ? 'completed' : 'failed',
      timestamp: Date.now(),
      data: { operation: 'completed' }
    });
  }

  // Method to notify when pattern operation starts
  notifyPatternStart(): void {
    this.eventEmitter.emit('pattern_operation', {
      type: 'pattern_operation',
      device: 'minco',
      status: 'started',
      timestamp: Date.now(),
      data: { operation: 'pattern' }
    });
  }

  // Method to notify when pattern operation completes
  notifyPatternComplete(success: boolean): void {
    this.eventEmitter.emit('pattern_operation', {
      type: 'pattern_operation',
      device: 'minco',
      status: success ? 'completed' : 'failed',
      timestamp: Date.now(),
      data: { operation: 'pattern' }
    });
  }
}

// Default configuration for Minco Light
export const MINCO_POLLING_CONFIG: PollingConfig = {
  baseInterval: 100,       // Start with 100ms
  minInterval: 50,         // Fastest possible
  maxInterval: 500,        // Fallback for slow responses
  retryDelay: 1000,        // Delay when morse is active
  maxConsecutiveErrors: 10 // Allow more errors due to morse operations
};