import type { CardProps } from '../../types/ui';
import { useTheme } from './ThemeProvider';

export function Card({
  title,
  subtitle,
  actions,
  className = '',
  children,
  ...props
}: CardProps) {
  const { theme } = useTheme();

  const cardClasses = [
    'rounded-xl p-6 shadow-lg border transition-all duration-200',
    theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : theme === 'purple'
      ? 'bg-indigo-900/50 border-indigo-800 backdrop-blur-md'
      : 'bg-white border-gray-200',
    className
  ].join(' ');

  const titleClasses = [
    'text-lg font-semibold mb-2',
    theme === 'dark' || theme === 'purple' ? 'text-gray-100' : 'text-gray-900'
  ].join(' ');

  const subtitleClasses = [
    'text-sm mb-4',
    theme === 'dark' || theme === 'purple' ? 'text-gray-400' : 'text-gray-600'
  ].join(' ');

  return (
    <div className={cardClasses} {...props}>
      {(title || subtitle || actions) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && <h3 className={titleClasses}>{title}</h3>}
            {subtitle && <p className={subtitleClasses}>{subtitle}</p>}
          </div>
          {actions && <div className="ml-4">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}