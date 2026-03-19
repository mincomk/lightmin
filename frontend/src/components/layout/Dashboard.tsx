import { useTheme, Button } from '../ui';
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
  const { theme, toggleTheme } = useTheme();

  const containerClasses = [
    'min-h-screen transition-colors duration-200',
    theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
  ].join(' ');

  const headerClasses = [
    'sticky top-0 z-10 backdrop-blur-sm border-b transition-colors duration-200',
    theme === 'dark' 
      ? 'bg-gray-900/80 border-gray-800' 
      : 'bg-gray-50/80 border-gray-200'
  ].join(' ');

  const headerContentClasses = [
    'max-w-6xl mx-auto px-4 py-4 flex items-center justify-between'
  ].join(' ');

  const titleClasses = [
    'text-xl font-semibold',
    theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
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
            
            {/* Theme Toggle Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="p-2"
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </Button>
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