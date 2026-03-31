import { Slider, useTheme } from '../ui';
import { TEMPERATURE_PRESETS, COLOR_LIMITS } from '../../utils/constants';
import { kelvinToHex } from '../../utils/colors';

interface TemperaturePickerProps {
  value: number;
  onChange?: (kelvin: number) => void;
  disabled?: boolean;
}

export function TemperaturePicker({
  value,
  onChange = () => {},
  disabled = false
}: TemperaturePickerProps) {
  const { theme } = useTheme();

  const containerClasses = [
    'space-y-4'
  ].join(' ');

  const presetsGridClasses = [
    'grid grid-cols-3 gap-2'
  ].join(' ');

  const getPresetButtonClasses = (preset: typeof TEMPERATURE_PRESETS[0]) => [
    'flex flex-col items-center p-3 rounded-lg border transition-all duration-200',
    'hover:scale-105 active:scale-95',
    value === preset.kelvin
      ? (theme === 'dark'
          ? 'border-blue-500 bg-blue-900/30 text-blue-300'
          : theme === 'purple'
          ? 'border-indigo-400 bg-indigo-900/40 text-indigo-200'
          : 'border-blue-400 bg-blue-50 text-blue-700')
      : (theme === 'dark'
          ? 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
          : theme === 'purple'
          ? 'border-indigo-800 bg-indigo-950/50 text-indigo-300 hover:border-indigo-700'
          : 'border-gray-300 bg-gray-100 text-gray-700 hover:border-gray-400'),
    disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
  ].join(' ');

  const colorPreviewClasses = [
    'w-6 h-6 rounded-full border-2 mb-1',
    theme === 'dark' ? 'border-gray-600' : theme === 'purple' ? 'border-indigo-800' : 'border-gray-300'
  ].join(' ');

  const nameClasses = [
    'text-xs font-medium'
  ].join(' ');

  const descriptionClasses = [
    'text-xs opacity-75'
  ].join(' ');

  const currentColorClasses = [
    'flex items-center gap-3 p-3 rounded-lg border',
    theme === 'dark' ? 'border-gray-600 bg-gray-700/30' : theme === 'purple' ? 'border-indigo-800 bg-indigo-950/30' : 'border-gray-300 bg-gray-50'
  ].join(' ');

  const currentColorPreviewClasses = [
    'w-8 h-8 rounded-full border-2',
    theme === 'dark' ? 'border-gray-500' : theme === 'purple' ? 'border-indigo-700' : 'border-gray-400'
  ].join(' ');

  const currentColorTextClasses = [
    'flex-1',
    theme === 'dark' ? 'text-gray-200' : theme === 'purple' ? 'text-indigo-100' : 'text-gray-800'
  ].join(' ');

  const handlePresetClick = (preset: typeof TEMPERATURE_PRESETS[0]) => {
    if (!disabled && onChange) {
      onChange(preset.kelvin);
    }
  };

  const currentColor = kelvinToHex(value);

  return (
    <div className={containerClasses}>
      {/* Current Color Display */}
      <div className={currentColorClasses}>
        <div 
          className={currentColorPreviewClasses}
          style={{ backgroundColor: currentColor }}
        />
        <div className={currentColorTextClasses}>
          <div className="font-medium text-sm">
            {value}K
          </div>
          <div className="text-xs opacity-75">
            {currentColor.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Temperature Slider */}
      <Slider
        min={COLOR_LIMITS.KELVIN_MIN}
        max={COLOR_LIMITS.KELVIN_MAX}
        value={value}
        onChange={onChange}
        step={100}
        disabled={disabled}
        label="Temperature"
        showValue={true}
      />

      {/* Preset Buttons */}
      <div className={presetsGridClasses}>
        {TEMPERATURE_PRESETS.map((preset) => (
          <button
            key={preset.kelvin}
            type="button"
            onClick={() => handlePresetClick(preset)}
            disabled={disabled}
            className={getPresetButtonClasses(preset)}
          >
            <div 
              className={colorPreviewClasses}
              style={{ backgroundColor: preset.color }}
            />
            <div className={nameClasses}>
              {preset.name}
            </div>
            <div className={descriptionClasses}>
              {preset.kelvin}K
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}