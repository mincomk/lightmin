// Real-time connection status indicator component

import { useWebSocketConnection, useConnectionHealth } from '../../hooks/useWebSocket';
import { webSocketService } from '../../services/websocket';
import { useTheme } from './ThemeProvider';

interface ConnectionStatusProps {
  showDetails?: boolean;
  className?: string;
}

export function ConnectionStatus({ showDetails = false, className = '' }: ConnectionStatusProps) {
  const { theme } = useTheme();
  const { connectionState, connect, disconnect } = useWebSocketConnection();
  const healthMetrics = useConnectionHealth();

  const getStatusColor = () => {
    switch (connectionState.status) {
      case 'connected':
        return theme === 'purple' ? 'text-emerald-400' : 'text-green-600 dark:text-green-400';
      case 'connecting':
      case 'reconnecting':
        return theme === 'purple' ? 'text-amber-400' : 'text-yellow-600 dark:text-yellow-400';
      case 'disconnected':
        return theme === 'purple' ? 'text-indigo-400' : 'text-gray-600 dark:text-gray-400';
      case 'error':
        return theme === 'purple' ? 'text-rose-400' : 'text-red-600 dark:text-red-400';
      default:
        return theme === 'purple' ? 'text-indigo-400' : 'text-gray-600 dark:text-gray-400';
    }
  };

  const getStatusIcon = () => {
    switch (connectionState.status) {
      case 'connected':
        return '●'; // Solid circle
      case 'connecting':
      case 'reconnecting':
        return '○'; // Open circle
      case 'disconnected':
        return '◌'; // Dotted circle
      case 'error':
        return '✕'; // X mark
      default:
        return '?';
    }
  };

  const getStatusText = () => {
    switch (connectionState.status) {
      case 'connected':
        return 'Real-time';
      case 'connecting':
        return 'Connecting...';
      case 'reconnecting':
        return `Reconnecting (${connectionState.reconnectAttempts})`;
      case 'disconnected':
        return 'Offline';
      case 'error':
        return 'Connection Error';
      default:
        return 'Unknown';
    }
  };

  const formatUptime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const forceReconnect = () => {
    webSocketService.forceReconnect();
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Status indicator */}
      <span className={`font-mono text-lg ${getStatusColor()}`} title={getStatusText()}>
        {getStatusIcon()}
      </span>
      
      {/* Status text */}
      <span className={`text-sm font-medium ${getStatusColor()}`}>
        {getStatusText()}
      </span>

      {/* Connection controls */}
      {(connectionState.status === 'disconnected' || connectionState.status === 'error') && (
        <button
          onClick={connect}
          className="ml-2 px-2 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
          title="Reconnect to real-time updates"
        >
          Connect
        </button>
      )}

      {connectionState.status === 'reconnecting' && (
        <button
          onClick={forceReconnect}
          className="ml-2 px-2 py-1 text-xs bg-orange-600 hover:bg-orange-700 text-white rounded transition-colors"
          title="Force reconnection"
        >
          Force Retry
        </button>
      )}

      {connectionState.status === 'connected' && showDetails && (
        <button
          onClick={disconnect}
          className="ml-2 px-2 py-1 text-xs bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
          title="Disconnect from real-time updates"
        >
          Disconnect
        </button>
      )}

      {/* Detailed status */}
      {showDetails && connectionState.status === 'connected' && (
        <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <div>Uptime: {formatUptime(healthMetrics.uptime)}</div>
          {healthMetrics.lastEventTime > 0 && (
            <div>
              Last event: {Math.floor((Date.now() - healthMetrics.lastEventTime) / 1000)}s ago
            </div>
          )}
        </div>
      )}

      {/* Error details */}
      {(connectionState.status === 'error' || connectionState.status === 'reconnecting') && connectionState.error && showDetails && (
        <div className="text-xs text-red-600 dark:text-red-400 max-w-xs truncate" title={connectionState.error}>
          {connectionState.error}
        </div>
      )}

      {/* Debug info for reconnecting state */}
      {connectionState.status === 'reconnecting' && showDetails && (
        <div className="text-xs text-yellow-600 dark:text-yellow-400">
          Attempt {connectionState.reconnectAttempts}/10
        </div>
      )}
    </div>
  );
}