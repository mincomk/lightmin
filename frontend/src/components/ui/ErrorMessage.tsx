import type { BaseComponentProps } from '../../types/ui';
import { useTheme } from './ThemeProvider';

interface ErrorMessageProps extends BaseComponentProps {
  error: string;
  onRetry?: () => void;
}

export function ErrorMessage({
  error,
  onRetry,
  className = '',
  ...props
}: ErrorMessageProps) {
  const { theme } = useTheme();

  const containerClasses = [
    'flex items-center gap-3 p-3 rounded-lg border',
    theme === 'dark'
      ? 'bg-red-900/20 border-red-800 text-red-300'
      : theme === 'purple'
      ? 'bg-rose-900/30 border-rose-800 text-rose-200'
      : 'bg-red-50 border-red-200 text-red-800',
    className
  ].join(' ');

  const iconClasses = [
    'w-5 h-5 flex-shrink-0',
    theme === 'dark' || theme === 'purple' ? 'text-red-400' : 'text-red-500'
  ].join(' ');

  const textClasses = [
    'flex-1 text-sm',
    theme === 'dark' || theme === 'purple' ? 'text-red-300' : 'text-red-700'
  ].join(' ');

  const buttonClasses = [
    'text-sm font-medium underline hover:no-underline',
    'focus:outline-none focus:ring-2 focus:ring-offset-1 rounded',
    theme === 'dark' || theme === 'purple'
      ? 'text-red-400 hover:text-red-300 focus:ring-red-500'
      : 'text-red-600 hover:text-red-500 focus:ring-red-400'
  ].join(' ');

  return (
    <div className={containerClasses} {...props}>
      <svg className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
        />
      </svg>
      <span className={textClasses}>{error}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className={buttonClasses}>
          Retry
        </button>
      )}
    </div>
  );
}