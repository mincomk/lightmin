// Lightmin API Types

export interface MincoLightStatus {
  status: boolean;
}

export interface MincoLightSetRequest {
  status: boolean;
}

export interface MincoPatternRequest {
  firstValue: boolean;
  pattern: number[];
}

export interface MincoMorseRequest {
  morse: string;
}

export interface MiLampColorMode {
  mode: 'color' | 'temperature';
  rgb?: number;
  kelvin?: number;
}

export interface MiLampColorRequest extends MiLampColorMode {
  smoothMs?: number;
}

export interface MiLampBrightnessRequest {
  brightness: number;
  smoothMs?: number;
}

export interface MiLampPowerRequest {
  power: boolean;
  smoothMs?: number;
}

export interface MiLampStatus {
  power: boolean;
  brightness: number;
  color: MiLampColorMode;
}

export interface AllLightsStatus {
  minco: boolean;
  milamp: MiLampStatus;
}

// UI State Types
export interface LightControlState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export interface TransitionSettings {
  mode: 'instant' | 'smooth' | 'custom';
  customMs?: number;
}

// Temperature Presets
export interface TemperaturePreset {
  name: string;
  kelvin: number;
  description: string;
  color: string; // hex color for preview
}