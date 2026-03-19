// Mi Lamp specific adaptive poller

import { AdaptivePoller } from './adaptive-poller.js';
import type { MiLamp } from './mi.js';
import type { DeviceState, MiLampStatus, PollingConfig } from './types.js';
import { SimpleEventEmitter } from './event-emitter.js';
import { MiLampTimeoutError, MiLampConnectionError } from './mi-timeout.js';

export class MiLampPoller extends AdaptivePoller<MiLampStatus> {
  private miLamp: MiLamp;
  private lastKnownState: MiLampStatus | null = null;

  constructor(
    miLamp: MiLamp,
    config: PollingConfig,
    eventEmitter: SimpleEventEmitter
  ) {
    super('milamp', config, eventEmitter);
    this.miLamp = miLamp;
  }

  async poll(): Promise<DeviceState<MiLampStatus>> {
    const timestamp = Date.now();
    
    try {
      // Get all Mi Lamp state in parallel - this is already optimized in the original code
      const [power, brightness, color] = await Promise.all([
        this.miLamp.power(),
        this.miLamp.brightness(),
        this.miLamp.color(),
      ]);

      const currentState: MiLampStatus = {
        power,
        brightness,
        color
      };

      // Check if state actually changed
      if (this._hasStateChanged(currentState)) {
        console.log(`[${this.deviceType}] State changed:`, {
          power: this.lastKnownState?.power !== power ? `${this.lastKnownState?.power} → ${power}` : power,
          brightness: this.lastKnownState?.brightness !== brightness ? `${this.lastKnownState?.brightness} → ${brightness}` : brightness,
          colorChanged: !this._isColorEqual(this.lastKnownState?.color, color)
        });
        this.lastKnownState = currentState;
      }

      const deviceState: DeviceState<MiLampStatus> = {
        device: 'milamp',
        data: currentState,
        timestamp,
        isHealthy: true
      };

      return deviceState;

    } catch (error) {
      const errorMessage = (error as Error).message;
      let isHealthIssue = true;

      // Handle specific Mi Lamp errors
      if (error instanceof MiLampTimeoutError) {
        console.log(`[${this.deviceType}] Timeout error - will retry with longer interval`);
        isHealthIssue = false; // Timeouts are not necessarily health issues
      } else if (error instanceof MiLampConnectionError) {
        console.warn(`[${this.deviceType}] Connection error:`, errorMessage);
        isHealthIssue = true;
      } else {
        console.warn(`[${this.deviceType}] Unexpected error:`, errorMessage);
      }

      const deviceState: DeviceState<MiLampStatus> = {
        device: 'milamp',
        data: this.lastKnownState || {
          power: false,
          brightness: 0,
          color: { mode: 'color', rgb: 0xffffff }
        },
        timestamp,
        error: errorMessage,
        isHealthy: !isHealthIssue
      };

      return deviceState;
    }
  }

  private _hasStateChanged(newState: MiLampStatus): boolean {
    if (!this.lastKnownState) {
      return true;
    }

    return (
      this.lastKnownState.power !== newState.power ||
      this.lastKnownState.brightness !== newState.brightness ||
      !this._isColorEqual(this.lastKnownState.color, newState.color)
    );
  }

  private _isColorEqual(color1: any, color2: any): boolean {
    if (!color1 || !color2) {
      return false;
    }

    if (color1.mode !== color2.mode) {
      return false;
    }

    if (color1.mode === 'color') {
      return color1.rgb === color2.rgb;
    } else if (color1.mode === 'temperature') {
      return color1.kelvin === color2.kelvin;
    }

    return false;
  }

  // Get the last known state for external access
  getLastKnownState(): MiLampStatus | null {
    return this.lastKnownState;
  }
}

// Default configuration for Mi Lamp
export const MI_LAMP_POLLING_CONFIG: PollingConfig = {
  baseInterval: 200,       // Start with 200ms (slower protocol)
  minInterval: 150,        // Respect miio constraints
  maxInterval: 1000,       // Fallback for timeouts
  retryDelay: 500,         // Shorter delay for retries
  maxConsecutiveErrors: 5  // Less tolerance for errors than Minco
};