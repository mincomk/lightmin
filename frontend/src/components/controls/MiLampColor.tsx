import { useState } from 'react';
import { Tabs } from '../ui';
import { TemperaturePicker } from './TemperaturePicker';
import { ColorPicker } from './ColorPicker';
import type { MiLampColorMode } from '../../types/lights';
import type { TabItem } from '../../types/ui';
import { DEFAULTS } from '../../utils/constants';

interface MiLampColorProps {
  color: MiLampColorMode;
  onChange: (color: MiLampColorMode) => void;
  disabled?: boolean;
}

export function MiLampColor({
  color,
  onChange,
  disabled = false
}: MiLampColorProps) {
  const [activeTab, setActiveTab] = useState(color.mode);

  const handleTemperatureChange = (kelvin: number) => {
    const newColor: MiLampColorMode = { mode: 'temperature', kelvin };
    onChange(newColor);
  };

  const handleColorChange = (rgb: number) => {
    const newColor: MiLampColorMode = { mode: 'color', rgb };
    onChange(newColor);
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as 'temperature' | 'color');
    
    // Switch color mode when tab changes
    if (tabId === 'temperature' && color.mode !== 'temperature') {
      onChange({ 
        mode: 'temperature', 
        kelvin: color.kelvin || DEFAULTS.MI_LAMP_TEMPERATURE 
      });
    } else if (tabId === 'color' && color.mode !== 'color') {
      onChange({ 
        mode: 'color', 
        rgb: color.rgb || DEFAULTS.MI_LAMP_COLOR 
      });
    }
  };

  const tabs: TabItem[] = [
    {
      id: 'temperature',
      label: 'Temperature',
      content: (
        <TemperaturePicker
          value={color.mode === 'temperature' ? color.kelvin || DEFAULTS.MI_LAMP_TEMPERATURE : DEFAULTS.MI_LAMP_TEMPERATURE}
          onChange={handleTemperatureChange}
          disabled={disabled}
        />
      )
    },
    {
      id: 'color',
      label: 'RGB Color',
      content: (
        <ColorPicker
          value={color.mode === 'color' ? color.rgb || DEFAULTS.MI_LAMP_COLOR : DEFAULTS.MI_LAMP_COLOR}
          onChange={handleColorChange}
          disabled={disabled}
        />
      )
    }
  ];

  return (
    <Tabs
      tabs={tabs}
      activeTab={activeTab}
      onChange={handleTabChange}
    />
  );
}