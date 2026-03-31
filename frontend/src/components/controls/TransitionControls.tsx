import { useState } from 'react';
import { Button, useTheme } from '../ui';
import { useTransitionSpeed } from '../../hooks';
import { DEFAULTS } from '../../utils/constants';
import type { TransitionSettings } from '../../types/lights';

export function TransitionControls() {
  const { theme } = useTheme();
  const { settings, setMode, setCustomMs } = useTransitionSpeed();
  const [customInput, setCustomInput] = useState(settings.customMs?.toString() || '300');

  const containerClasses = [
    'space-y-3'
  ].join(' ');

  const labelClasses = [
    'block text-sm font-medium mb-2',
    theme === 'dark' ? 'text-gray-300' : theme === 'purple' ? 'text-indigo-300' : 'text-gray-700'
  ].join(' ');

  const buttonGroupClasses = [
    'flex gap-2 flex-wrap'
  ].join(' ');

  const inputClasses = [
    'w-24 px-3 py-1 text-sm rounded border transition-colors',
    theme === 'dark'
      ? 'bg-gray-800 border-gray-600 text-gray-200 placeholder-gray-400'
      : theme === 'purple'
      ? 'bg-indigo-950 border-indigo-800 text-indigo-100 placeholder-indigo-400'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500',
    theme === 'purple' ? 'focus:ring-indigo-500' : 'focus:ring-blue-500',
    'focus:outline-none focus:ring-2'
  ].join(' ');

  const getButtonVariant = (mode: TransitionSettings['mode']) => {
    return settings.mode === mode ? 'primary' : 'secondary';
  };

  const handleModeChange = (mode: TransitionSettings['mode']) => {
    setMode(mode);
  };

  const handleCustomInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomInput(value);
    
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue >= 0 && numValue <= DEFAULTS.CUSTOM_TRANSITION_MAX) {
      setCustomMs(numValue);
    }
  };

  return (
    <div className={containerClasses}>
      <label className={labelClasses}>
        Transition Speed
      </label>
      
      <div className={buttonGroupClasses}>
        <Button
          variant={getButtonVariant('instant')}
          size="sm"
          onClick={() => handleModeChange('instant')}
        >
          Instant
        </Button>
        
        <Button
          variant={getButtonVariant('smooth')}
          size="sm"
          onClick={() => handleModeChange('smooth')}
        >
          Smooth (300ms)
        </Button>
        
        <Button
          variant={getButtonVariant('custom')}
          size="sm"
          onClick={() => handleModeChange('custom')}
        >
          Custom
        </Button>
      </div>

      {settings.mode === 'custom' && (
        <div className="flex items-center gap-2 mt-2">
          <input
            type="number"
            min="0"
            max={DEFAULTS.CUSTOM_TRANSITION_MAX}
            value={customInput}
            onChange={handleCustomInput}
            className={inputClasses}
            placeholder="300"
          />
          <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : theme === 'purple' ? 'text-indigo-400' : 'text-gray-600'}`}>
            ms
          </span>
        </div>
      )}
    </div>
  );
}