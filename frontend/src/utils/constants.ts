import type { TemperaturePreset } from '../types/lights';

// API Configuration
export const API_BASE_URL = 'http://localhost:10308';

export const API_ENDPOINTS = {
  // Minco Light
  MINCO_STATUS: '/status',
  MINCO_PATTERN: '/pattern',
  MINCO_MORSE: '/morse',
  
  // Mi Lamp
  MI_LAMP_STATUS: '/mi-lamp/status',
  MI_LAMP_POWER: '/mi-lamp/power',
  MI_LAMP_BRIGHTNESS: '/mi-lamp/brightness',
  MI_LAMP_COLOR: '/mi-lamp/color',
  
  // Unified
  ALL_LIGHTS: '/lights/status'
} as const;

// Transition Settings
export const TRANSITION_PRESETS = {
  INSTANT: 0,
  SMOOTH: 300,
  SLOW: 1000
} as const;

export const TRANSITION_MODES = {
  INSTANT: { label: 'Instant', value: 0 },
  SMOOTH: { label: 'Smooth', value: 300 },
  CUSTOM: { label: 'Custom', value: -1 }
} as const;

// Temperature Presets with color previews
export const TEMPERATURE_PRESETS: TemperaturePreset[] = [
  { 
    name: 'Candle', 
    kelvin: 1700, 
    description: 'Warm amber',
    color: '#ff9329'
  },
  { 
    name: 'Warm', 
    kelvin: 2700, 
    description: 'Cozy white',
    color: '#ffc649'
  },
  { 
    name: 'Soft', 
    kelvin: 3000, 
    description: 'Relaxed white',
    color: '#ffd24d'
  },
  { 
    name: 'Cool', 
    kelvin: 4000, 
    description: 'Bright white',
    color: '#ffe066'
  },
  { 
    name: 'Day', 
    kelvin: 5000, 
    description: 'Natural light',
    color: '#fff2cc'
  },
  { 
    name: 'Bright', 
    kelvin: 6500, 
    description: 'Cool daylight',
    color: '#e6f3ff'
  }
];

// Color Constants
export const COLOR_LIMITS = {
  RGB_MIN: 0x000000,
  RGB_MAX: 0xFFFFFF,
  KELVIN_MIN: 1700,
  KELVIN_MAX: 6500,
  BRIGHTNESS_MIN: 0,
  BRIGHTNESS_MAX: 100
} as const;

// UI Constants
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280
} as const;

export const DEBOUNCE_DELAYS = {
  API_CALL: 300,
  SEARCH: 500,
  RESIZE: 100
} as const;

// Default Values
export const DEFAULTS = {
  TRANSITION_MS: TRANSITION_PRESETS.SMOOTH,
  MI_LAMP_BRIGHTNESS: 75,
  MI_LAMP_TEMPERATURE: 3000,
  MI_LAMP_COLOR: 0xFFFFFF, // White
  CUSTOM_TRANSITION_MAX: 5000
} as const;