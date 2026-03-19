// Base adaptive poller with smart interval adjustment and error handling

import type { DevicePoller, PollingConfig, PollingMetrics, DeviceState, DeviceType } from './types.js';
import { SimpleEventEmitter } from './event-emitter.js';

export abstract class AdaptivePoller<T = any> implements DevicePoller<T> {
  public readonly deviceType: DeviceType;
  public readonly config: PollingConfig;
  protected eventEmitter: SimpleEventEmitter;
  
  private _metrics: PollingMetrics;
  private _isRunning = false;
  private _intervalId: NodeJS.Timeout | null = null;
  private _lastPollTime = 0;
  private responseTimeHistory: number[] = [];
  private readonly maxHistorySize = 20;

  constructor(
    deviceType: DeviceType,
    config: PollingConfig,
    eventEmitter: SimpleEventEmitter
  ) {
    this.deviceType = deviceType;
    this.config = { ...config };
    this.eventEmitter = eventEmitter;
    
    this._metrics = {
      averageResponseTime: 0,
      consecutiveErrors: 0,
      successCount: 0,
      errorCount: 0,
      lastSuccessTime: 0,
      currentInterval: config.baseInterval,
    };
  }

  get metrics(): PollingMetrics {
    return { ...this._metrics };
  }

  get isRunning(): boolean {
    return this._isRunning;
  }

  async start(): Promise<void> {
    if (this._isRunning) {
      console.warn(`[${this.deviceType}] Poller already running`);
      return;
    }

    console.log(`[${this.deviceType}] Starting adaptive poller with ${this.config.baseInterval}ms interval`);
    this._isRunning = true;
    this._scheduleNext();
    
    this.eventEmitter.emit('polling_status', {
      type: 'polling_status',
      device: this.deviceType,
      timestamp: Date.now(),
      data: {
        status: 'connected',
        interval: this._metrics.currentInterval,
        message: 'Polling started'
      }
    });
  }

  async stop(): Promise<void> {
    if (!this._isRunning) {
      return;
    }

    console.log(`[${this.deviceType}] Stopping adaptive poller`);
    this._isRunning = false;
    
    if (this._intervalId) {
      clearTimeout(this._intervalId);
      this._intervalId = null;
    }

    this.eventEmitter.emit('polling_status', {
      type: 'polling_status',
      device: this.deviceType,
      timestamp: Date.now(),
      data: {
        status: 'disconnected',
        message: 'Polling stopped'
      }
    });
  }

  abstract poll(): Promise<DeviceState<T>>;

  updateConfig(newConfig: Partial<PollingConfig>): void {
    Object.assign(this.config, newConfig);
    console.log(`[${this.deviceType}] Config updated:`, newConfig);
  }

  getHealth(): boolean {
    const now = Date.now();
    const timeSinceLastSuccess = now - this._metrics.lastSuccessTime;
    const maxAllowedGap = this._metrics.currentInterval * 10; // Allow 10 missed polls
    
    return this._metrics.consecutiveErrors < this.config.maxConsecutiveErrors && 
           (this._metrics.lastSuccessTime === 0 || timeSinceLastSuccess < maxAllowedGap);
  }

  protected async _executePoll(): Promise<void> {
    if (!this._isRunning) {
      return;
    }

    // Rate limiting - ensure minimum time between polls
    const now = Date.now();
    const timeSinceLastPoll = now - this._lastPollTime;
    if (timeSinceLastPoll < this.config.minInterval) {
      this._scheduleNext(this.config.minInterval - timeSinceLastPoll);
      return;
    }

    this._lastPollTime = now;
    const startTime = Date.now();

    try {
      const deviceState = await this.poll();
      const responseTime = Date.now() - startTime;
      
      this._updateSuccessMetrics(responseTime);
      this._adjustInterval();
      
      // Emit state change event
      this.eventEmitter.emit('device_state_change', {
        type: 'device_state_change',
        device: this.deviceType,
        timestamp: deviceState.timestamp,
        data: deviceState.data,
        error: deviceState.error
      });

      this._scheduleNext();

    } catch (error) {
      const responseTime = Date.now() - startTime;
      this._updateErrorMetrics(error as Error);
      
      console.warn(`[${this.deviceType}] Poll failed after ${responseTime}ms:`, (error as Error).message);
      
      // Emit error event
      this.eventEmitter.emit('device_state_change', {
        type: 'device_state_change',
        device: this.deviceType,
        timestamp: Date.now(),
        data: {} as T,
        error: (error as Error).message
      });

      // Schedule retry with error delay
      const retryDelay = this._calculateRetryDelay();
      this._scheduleNext(retryDelay);
    }
  }

  private _updateSuccessMetrics(responseTime: number): void {
    this._metrics.successCount++;
    this._metrics.consecutiveErrors = 0;
    this._metrics.lastSuccessTime = Date.now();
    
    // Update response time history
    this.responseTimeHistory.push(responseTime);
    if (this.responseTimeHistory.length > this.maxHistorySize) {
      this.responseTimeHistory.shift();
    }
    
    // Calculate average response time
    this._metrics.averageResponseTime = 
      this.responseTimeHistory.reduce((sum, time) => sum + time, 0) / 
      this.responseTimeHistory.length;
  }

  private _updateErrorMetrics(error: Error): void {
    this._metrics.errorCount++;
    this._metrics.consecutiveErrors++;
  }

  private _adjustInterval(): void {
    const { averageResponseTime } = this._metrics;
    const { baseInterval, minInterval, maxInterval } = this.config;
    
    let newInterval = this._metrics.currentInterval;

    // If responses are consistently fast, decrease interval
    if (averageResponseTime < baseInterval * 0.3 && this._metrics.consecutiveErrors === 0) {
      newInterval = Math.max(minInterval, this._metrics.currentInterval * 0.9);
    }
    // If responses are slow, increase interval
    else if (averageResponseTime > baseInterval * 0.8) {
      newInterval = Math.min(maxInterval, this._metrics.currentInterval * 1.1);
    }
    // If we have consecutive errors, slow down
    else if (this._metrics.consecutiveErrors > 2) {
      newInterval = Math.min(maxInterval, this._metrics.currentInterval * 1.5);
    }

    if (newInterval !== this._metrics.currentInterval) {
      console.log(`[${this.deviceType}] Adjusting interval: ${this._metrics.currentInterval}ms → ${Math.round(newInterval)}ms (avg response: ${Math.round(averageResponseTime)}ms)`);
      this._metrics.currentInterval = Math.round(newInterval);
    }
  }

  private _calculateRetryDelay(): number {
    // Exponential backoff for errors, but cap it
    const baseDelay = this.config.retryDelay;
    const backoffMultiplier = Math.min(4, Math.pow(1.5, this._metrics.consecutiveErrors - 1));
    return Math.min(baseDelay * backoffMultiplier, this.config.maxInterval);
  }

  private _scheduleNext(delay?: number): void {
    if (!this._isRunning) {
      return;
    }

    const nextInterval = delay || this._metrics.currentInterval;
    
    this._intervalId = setTimeout(() => {
      this._executePoll().catch(error => {
        console.error(`[${this.deviceType}] Unexpected error in poll execution:`, error);
      });
    }, nextInterval);
  }
}