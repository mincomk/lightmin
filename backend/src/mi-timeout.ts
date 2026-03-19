import { Device } from "miio-api";

// Custom error types for timeout handling
export class MiLampTimeoutError extends Error {
    constructor(operation: string, attempts: number, timeout: number) {
        super(`Mi Lamp operation '${operation}' timed out after ${attempts} attempts (${timeout}ms timeout)`);
        this.name = 'MiLampTimeoutError';
    }
}

export class MiLampConnectionError extends Error {
    constructor(operation: string, originalError: Error) {
        super(`Mi Lamp connection failed for operation '${operation}': ${originalError.message}`);
        this.name = 'MiLampConnectionError';
        this.cause = originalError;
    }
}

// Operation configuration
export interface CallConfig {
    timeout: number;
    attempts: number;
    delay: number;
    operation: 'read' | 'write';
}

// Predefined configurations for different operation types
export const TIMEOUT_CONFIG = {
    read: { 
        timeout: 100,     // Fast response for UI
        attempts: 3,      // Quick retries
        delay: 50,        // Short delay between retries
        operation: 'read' as const
    },
    write: { 
        timeout: 500,     // More reliable for commands
        attempts: 3,      // Standard retries
        delay: 50,        // Short delay between retries  
        operation: 'write' as const
    }
} as const;

// Device wrapper class with timeout/retry logic
export class MiLampDeviceWrapper {
    private device: Device;
    private lastCall: number = 0;
    private static readonly MIN_CALL_INTERVAL = 10; // Minimum ms between calls

    constructor(device: Device) {
        this.device = device;
    }

    /**
     * Make a device call with timeout and retry logic
     */
    async call<T>(method: string, params: any[] = [], config: CallConfig): Promise<T> {
        const operationId = `${method}(${JSON.stringify(params)})`;
        
        // Rate limiting to prevent overwhelming the device
        await this.rateLimitCall();

        let lastError: Error | null = null;
        const startTime = Date.now();

        for (let attempt = 1; attempt <= config.attempts; attempt++) {
            try {
                const callOptions = {
                    timeout: config.timeout,
                    attempts: 1, // We handle retries ourselves
                    delay: 0     // No delay in miio-api, we handle it
                };

                const result = await this.device.call(method, params, callOptions) as T;
                
                // Log successful call if it took multiple attempts
                if (attempt > 1) {
                    console.log(`[MiLamp] ${operationId} succeeded on attempt ${attempt}/${config.attempts}`);
                }

                return result;

            } catch (error) {
                lastError = error as Error;
                const elapsed = Date.now() - startTime;

                // Log the attempt failure
                console.warn(`[MiLamp] ${operationId} attempt ${attempt}/${config.attempts} failed after ${elapsed}ms:`, (error as Error).message);

                // If this was the last attempt, break out of loop
                if (attempt === config.attempts) {
                    break;
                }

                // Wait before next attempt
                if (config.delay > 0) {
                    await this.sleep(config.delay);
                }
            }
        }

        // All attempts failed - determine error type and throw
        const totalElapsed = Date.now() - startTime;
        console.error(`[MiLamp] ${operationId} failed after ${config.attempts} attempts (${totalElapsed}ms total)`);

        // Check if this looks like a timeout vs connection error
        if (lastError && lastError.message.includes('timeout')) {
            throw new MiLampTimeoutError(operationId, config.attempts, config.timeout);
        } else if (lastError) {
            throw new MiLampConnectionError(operationId, lastError);
        } else {
            throw new MiLampConnectionError(operationId, new Error('Unknown error'));
        }
    }

    /**
     * Convenience method for read operations (get_prop)
     */
    async read<T>(properties: string[]): Promise<T> {
        return this.call<T>("get_prop", properties, TIMEOUT_CONFIG.read);
    }

    /**
     * Convenience method for write operations (set_*)
     */
    async write<T>(method: string, params: any[]): Promise<T> {
        return this.call<T>(method, params, TIMEOUT_CONFIG.write);
    }

    /**
     * Rate limiting to prevent overwhelming the device
     */
    private async rateLimitCall(): Promise<void> {
        const now = Date.now();
        const timeSinceLastCall = now - this.lastCall;
        
        if (timeSinceLastCall < MiLampDeviceWrapper.MIN_CALL_INTERVAL) {
            const waitTime = MiLampDeviceWrapper.MIN_CALL_INTERVAL - timeSinceLastCall;
            await this.sleep(waitTime);
        }
        
        this.lastCall = Date.now();
    }

    /**
     * Simple sleep utility
     */
    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Get underlying device for direct access if needed
     */
    getDevice(): Device {
        return this.device;
    }
}

/**
 * Factory function to create a wrapped Mi Lamp device
 */
export async function createWrappedMiLamp(address: string, token: string): Promise<MiLampDeviceWrapper> {
    const device = await Device.discover({ address, token }, TIMEOUT_CONFIG.read);
    return new MiLampDeviceWrapper(device);
}