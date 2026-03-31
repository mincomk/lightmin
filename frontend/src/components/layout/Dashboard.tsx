import { useTheme } from '../ui';
import { ConnectionStatus } from '../ui/ConnectionStatus';
import { RealtimeIndicator } from '../ui/RealtimeIndicator';
import type { BaseComponentProps } from '../../types/ui';

interface DashboardProps extends BaseComponentProps {
  title?: string;
}

export function Dashboard({
  title = "Lightmin Control Panel",
  className = '',
  children,
  ...props
}: DashboardProps) {
  const { theme } = useTheme();

  const containerClasses = [
    'min-h-screen transition-colors duration-200',
    theme === 'dark' ? 'bg-gray-900' : 
    theme === 'purple' ? 'bg-indigo-950' : 'bg-gray-50'
  ].join(' ');

  const headerClasses = [
    'sticky top-0 z-10 backdrop-blur-sm border-b transition-colors duration-200',
    theme === 'dark' 
      ? 'bg-gray-900/80 border-gray-800' 
      : theme === 'purple'
      ? 'bg-indigo-950/80 border-indigo-800'
      : 'bg-gray-50/80 border-gray-200'
  ].join(' ');

  const headerContentClasses = [
    'max-w-6xl mx-auto px-4 py-4 flex items-center justify-between'
  ].join(' ');

  const titleClasses = [
    'text-xl font-semibold',
    theme === 'dark' || theme === 'purple' ? 'text-gray-100' : 'text-gray-900'
  ].join(' ');

  const mainClasses = [
    'max-w-6xl mx-auto p-4',
    className
  ].join(' ');

  const gridClasses = [
    'grid gap-6',
    'grid-cols-1',
    'md:grid-cols-2',
    'auto-rows-max'
  ].join(' ');

  return (
    <div className={containerClasses} {...props}>
      {/* Header */}
      <header className={headerClasses}>
        <div className={headerContentClasses}>
          <div className="flex items-center space-x-4">
            <h1 className={titleClasses}>{title}</h1>
            <ConnectionStatus />
          </div>
          
          <div className="flex items-center gap-3">
            {/* Real-time activity indicator */}
            <RealtimeIndicator />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={mainClasses}>
        <div className={gridClasses}>
          {children}
        </div>
      </main>
    </div>
  );
}