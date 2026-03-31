import { useState } from 'react';
import type { ToggleProps } from '../../types/ui';
import { useTheme } from './ThemeProvider';

export function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  size = 'md',
  className = '',
  ...props
}: ToggleProps) {
  const { theme } = useTheme();
  const [isPressed, setIsPressed] = useState(false);

  const containerClasses = [
    'inline-flex items-center gap-3',
    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
    className
  ].join(' ');

  const sizeConfig = {
    sm: { switch: 'w-8 h-5', thumb: 'w-3 h-3', translate: 'translate-x-3' },
    md: { switch: 'w-11 h-6', thumb: 'w-4 h-4', translate: 'translate-x-5' },
    lg: { switch: 'w-14 h-7', thumb: 'w-5 h-5', translate: 'translate-x-7' }
  };

  const config = sizeConfig[size];

  const switchClasses = [
    config.switch,
    'relative inline-flex items-center rounded-full transition-colors duration-200',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    disabled ? 'cursor-not-allowed' : 'cursor-pointer',
    isPressed ? 'scale-95' : '',
    checked 
      ? (theme === 'dark' 
          ? 'bg-blue-600 focus:ring-blue-500' 
          : theme === 'purple'
          ? 'bg-indigo-500 focus:ring-indigo-400'
          : 'bg-blue-500 focus:ring-blue-400')
      : (theme === 'dark' 
          ? 'bg-gray-600 focus:ring-gray-500' 
          : theme === 'purple'
          ? 'bg-indigo-900/40 focus:ring-indigo-800'
          : 'bg-gray-300 focus:ring-gray-400')
  ].join(' ');

  const thumbClasses = [
    config.thumb,
    'inline-block rounded-full bg-white shadow-lg transform transition-transform duration-200',
    checked ? config.translate : 'translate-x-1'
  ].join(' ');

  const labelClasses = [
    'select-none',
    theme === 'dark' ? 'text-gray-200' : theme === 'purple' ? 'text-indigo-200' : 'text-gray-700',
    disabled ? 'opacity-50' : ''
  ].join(' ');

  const handleClick = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const handleMouseDown = () => setIsPressed(true);
  const handleMouseUp = () => setIsPressed(false);
  const handleMouseLeave = () => setIsPressed(false);

  return (
    <label className={containerClasses} {...props}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={switchClasses}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <span className={thumbClasses} />
      </button>
      {label && <span className={labelClasses}>{label}</span>}
    </label>
  );
}