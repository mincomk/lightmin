import { Chrome } from '@uiw/react-color';
import { useTheme } from '../ui';
import { rgbToHex, hexToRgb, intToRgbValues } from '../../utils/colors';

interface ColorPickerProps {
  value: number; // RGB integer value
  onChange: (rgb: number) => void;
  disabled?: boolean;
}

export function ColorPicker({
  value,
  onChange,
  disabled = false
}: ColorPickerProps) {
  const { theme } = useTheme();

  const containerClasses = [
    'space-y-4'
  ].join(' ');

  const currentColorClasses = [
    'flex items-center gap-3 p-3 rounded-lg border',
    theme === 'dark' ? 'border-gray-600 bg-gray-700/30' : theme === 'purple' ? 'border-indigo-800 bg-indigo-900/30' : 'border-gray-300 bg-gray-50'
  ].join(' ');

  const colorPreviewClasses = [
    'w-8 h-8 rounded-full border-2',
    theme === 'dark' ? 'border-gray-500' : theme === 'purple' ? 'border-indigo-700' : 'border-gray-400'
  ].join(' ');

  const colorInfoClasses = [
    'flex-1',
    theme === 'dark' ? 'text-gray-200' : theme === 'purple' ? 'text-indigo-100' : 'text-gray-800'
  ].join(' ');

  const pickerWrapperClasses = [
    'rounded-lg overflow-hidden',
    disabled ? 'opacity-50 pointer-events-none' : ''
  ].join(' ');

  // Convert RGB integer to hex for the color picker
  const hexValue = rgbToHex(value);
  const { r, g, b } = intToRgbValues(value);

  const handleColorChange = (color: any) => {
    if (!disabled && color.hex) {
      const rgbInt = hexToRgb(color.hex);
      onChange(rgbInt);
    }
  };

  return (
    <div className={containerClasses}>
      {/* Current Color Display */}
      <div className={currentColorClasses}>
        <div 
          className={colorPreviewClasses}
          style={{ backgroundColor: hexValue }}
        />
        <div className={colorInfoClasses}>
          <div className="font-medium text-sm">
            RGB({r}, {g}, {b})
          </div>
          <div className="text-xs opacity-75">
            {hexValue.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Color Picker */}
      <div className={pickerWrapperClasses}>
        <Chrome
          color={hexValue}
          onChange={handleColorChange}
          style={{
            background: 'transparent',
            boxShadow: 'none',
            width: '100%'
          }}
        />
      </div>
    </div>
  );
}