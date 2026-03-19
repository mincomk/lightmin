import { Slider } from '../ui';
import { COLOR_LIMITS } from '../../utils/constants';

interface BrightnessSliderProps {
  value: number;
  onChange?: (brightness: number) => void;
  disabled?: boolean;
}

export function BrightnessSlider({
  value,
  onChange = () => {},
  disabled = false
}: BrightnessSliderProps) {
  return (
    <Slider
      min={COLOR_LIMITS.BRIGHTNESS_MIN}
      max={COLOR_LIMITS.BRIGHTNESS_MAX}
      value={value}
      onChange={onChange}
      step={1}
      disabled={disabled}
      label="Brightness"
      showValue={true}
    />
  );
}