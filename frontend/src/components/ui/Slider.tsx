import { useState, useEffect } from 'react';
import type { SliderProps } from '../../types/ui';
import { useTheme } from './ThemeProvider';

export function Slider({
  min,
  max,
  value,
  onChange = () => {},
  step = 1,
  disabled = false,
  label,
  showValue = true,
  className = '',
  ...props
}: SliderProps) {
  const { theme } = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const [hasUserChanged, setHasUserChanged] = useState(false);

  // Only update local value from props if user hasn't made changes or if it's a significant external change
  useEffect(() => {
    // If the prop value changes significantly and user isn't currently dragging,
    // and it's not just a small difference (which might be from failed API calls),
    // then sync the local value
    const difference = Math.abs(value - localValue);
    const significantChange = difference > step; // Only sync if change is more than one step
    
    console.log('Slider useEffect sync check:', { 
      value, 
      localValue, 
      isDragging, 
      hasUserChanged, 
      difference, 
      significantChange,
      step
    });
    
    if (!isDragging && (!hasUserChanged || significantChange)) {
      console.log('Slider: Syncing localValue to prop value', { from: localValue, to: value });
      setLocalValue(value);
      if (significantChange && hasUserChanged) {
        // Reset user changed flag if we're syncing a significant external change
        setHasUserChanged(false);
      }
    }
  }, [value, localValue, isDragging, hasUserChanged, step]);

  const percentage = ((localValue - min) / (max - min)) * 100;

  const containerClasses = [
    'space-y-2',
    disabled ? 'opacity-50 pointer-events-none' : '',
    className
  ].join(' ');

  const headerClasses = [
    'flex items-center justify-between',
    theme === 'dark' ? 'text-gray-200' : theme === 'purple' ? 'text-indigo-200' : 'text-gray-700'
  ].join(' ');

  const labelClasses = [
    'text-sm font-medium',
    theme === 'dark' ? 'text-gray-300' : theme === 'purple' ? 'text-indigo-300' : 'text-gray-600'
  ].join(' ');

  const valueClasses = [
    'text-sm font-mono',
    theme === 'dark' ? 'text-gray-400' : theme === 'purple' ? 'text-indigo-400' : 'text-gray-500'
  ].join(' ');

  const trackClasses = [
    'relative h-2 rounded-full transition-all duration-200',
    isDragging ? 'scale-y-110' : '',
    theme === 'dark' ? 'bg-gray-700' : theme === 'purple' ? 'bg-indigo-900/40' : 'bg-gray-200'
  ].join(' ');

  const fillClasses = [
    'absolute top-0 left-0 h-full rounded-full transition-all duration-200',
    theme === 'dark' ? 'bg-blue-500' : theme === 'purple' ? 'bg-indigo-500' : 'bg-blue-400'
  ].join(' ');

  const thumbClasses = [
    'absolute top-1/2 w-5 h-5 -mt-2.5 -ml-2.5 rounded-full shadow-lg',
    'transition-all duration-200 cursor-pointer',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    isDragging ? 'scale-110' : 'hover:scale-105',
    theme === 'dark' 
      ? 'bg-white border-2 border-blue-500 focus:ring-blue-500' 
      : theme === 'purple'
      ? 'bg-white border-2 border-indigo-500 focus:ring-indigo-400'
      : 'bg-white border-2 border-blue-400 focus:ring-blue-300'
  ].join(' ');

  const inputClasses = [
    'absolute inset-0 w-full h-full opacity-0 cursor-pointer',
    'focus:outline-none'
  ].join(' ');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(e.target.value);
    console.log('Slider handleChange:', { newValue, oldLocalValue: localValue });
    setLocalValue(newValue);
    setHasUserChanged(true);
    
    // Still call onChange for immediate UI feedback, but the main logic 
    // will be handled by the background loop
    onChange(newValue);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className={containerClasses} {...props}>
      {(label || showValue) && (
        <div className={headerClasses}>
          {label && <label className={labelClasses}>{label}</label>}
          {showValue && <span className={valueClasses}>{localValue}</span>}
        </div>
      )}
      
      <div className="relative">
        <div className={trackClasses}>
          <div 
            className={fillClasses}
            style={{ width: `${percentage}%` }}
          />
          <div 
            className={thumbClasses}
            style={{ left: `${percentage}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localValue}
          onChange={handleChange}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          disabled={disabled}
          className={inputClasses}
        />
      </div>
    </div>
  );
}