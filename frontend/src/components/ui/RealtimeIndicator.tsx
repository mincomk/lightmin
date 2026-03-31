// Real-time activity indicator showing device updates

import { useWebSocketEvents } from '../../hooks/useWebSocket';
import { useEffect, useState } from 'react';
import type { DeviceStateEvent } from '../../types/realtime';
import { useTheme } from './ThemeProvider';

interface RealtimeIndicatorProps {
  className?: string;
}

export function RealtimeIndicator({ className = '' }: RealtimeIndicatorProps) {
  const { theme } = useTheme();
  const [lastActivity, setLastActivity] = useState<{
    device: string;
    timestamp: number;
  } | null>(null);

  const [showPulse, setShowPulse] = useState(false);

  const { lastEvent } = useWebSocketEvents<DeviceStateEvent>('device_state_change');

  useEffect(() => {
    if (lastEvent) {
      setLastActivity({
        device: lastEvent.device,
        timestamp: lastEvent.timestamp
      });

      // Show pulse animation
      setShowPulse(true);
      const timeout = setTimeout(() => setShowPulse(false), 300);
      return () => clearTimeout(timeout);
    }
  }, [lastEvent]);

  if (!lastActivity) {
    return null;
  }

  const timeSinceLastActivity = Math.floor((Date.now() - lastActivity.timestamp) / 1000);
  
  // Don't show if activity was more than 30 seconds ago
  if (timeSinceLastActivity > 30) {
    return null;
  }

  const deviceName = lastActivity.device === 'minco' ? 'Minco Light' : 'Mi Lamp';

  return (
    <div className={`flex items-center space-x-2 text-xs ${theme === 'purple' ? 'text-indigo-400' : 'text-gray-500 dark:text-gray-400'} ${className}`}>
      <div className={`w-2 h-2 rounded-full bg-green-500 ${showPulse ? 'animate-pulse' : ''}`} />
      <span>
        {deviceName} updated {timeSinceLastActivity}s ago
      </span>
    </div>
  );
}