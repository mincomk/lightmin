import { useEffect, useRef } from 'react';

interface ValueSyncConfig<T> {
  currentValue: T;
  targetValue: T;
  onSync: (newValue: T) => void;
  enabled?: boolean;
  intervalMs?: number;
  debounceMs?: number;
}

/**
 * Hook that continuously compares current value vs target value
 * and calls onSync when they differ. Includes debouncing to avoid
 * rapid API calls.
 */
export function useValueSync<T>({
  currentValue,
  targetValue,
  onSync,
  enabled = true,
  intervalMs = 500,
  debounceMs = 1000
}: ValueSyncConfig<T>) {
  const lastSyncTime = useRef<number>(0);
  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const lastTargetValue = useRef<T>(targetValue);
  
  // Stable reference to onSync to avoid useEffect restarts
  const onSyncRef = useRef(onSync);
  onSyncRef.current = onSync;

  useEffect(() => {
    if (!enabled) {
      // Clear any existing timers if disabled
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    const checkAndSync = () => {
      // Only proceed if values are different
      if (currentValue === targetValue) {
        return;
      }

      // Check if target value has changed since last check
      const targetValueChanged = lastTargetValue.current !== targetValue;
      
      if (targetValueChanged) {
        console.log('ValueSync: Target value changed, resetting debounce timer');
        lastTargetValue.current = targetValue;
        
        // Clear any pending timeout since target value changed
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        // Set up debounced sync
        timeoutRef.current = setTimeout(() => {
          const timeSinceLastSync = Date.now() - lastSyncTime.current;
          
          // Only sync if enough time has passed since last sync
          if (timeSinceLastSync >= debounceMs) {
            console.log('ValueSync: Executing sync', { targetValue });
            lastSyncTime.current = Date.now();
            onSyncRef.current(targetValue);
          } else {
            console.log('ValueSync: Skipping sync due to debounce', { timeSinceLastSync, debounceMs });
          }
        }, debounceMs);
      }
    };

    // Start the background loop
    intervalRef.current = setInterval(checkAndSync, intervalMs);
    
    // Also check immediately
    checkAndSync();

    // Cleanup on unmount or dependency change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [currentValue, targetValue, enabled, intervalMs, debounceMs]); // Remove onSync from dependencies
}