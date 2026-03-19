// Color conversion utilities

/**
 * Convert RGB integer to hex string
 */
export function rgbToHex(rgb: number): string {
  return `#${rgb.toString(16).padStart(6, '0').toUpperCase()}`;
}

/**
 * Convert hex string to RGB integer
 */
export function hexToRgb(hex: string): number {
  const cleaned = hex.replace('#', '');
  return parseInt(cleaned, 16);
}

/**
 * Convert RGB values to integer
 */
export function rgbValuesToInt(r: number, g: number, b: number): number {
  return (r << 16) | (g << 8) | b;
}

/**
 * Convert RGB integer to separate R, G, B values
 */
export function intToRgbValues(rgb: number): { r: number; g: number; b: number } {
  return {
    r: (rgb >> 16) & 0xFF,
    g: (rgb >> 8) & 0xFF,
    b: rgb & 0xFF
  };
}

/**
 * Get approximate color for temperature in Kelvin
 * Based on Tanner Helland's algorithm
 */
export function kelvinToRgb(kelvin: number): { r: number; g: number; b: number } {
  const temp = kelvin / 100;
  let red: number;
  let green: number;
  let blue: number;

  // Calculate red
  if (temp <= 66) {
    red = 255;
  } else {
    red = temp - 60;
    red = 329.698727446 * Math.pow(red, -0.1332047592);
    red = Math.max(0, Math.min(255, red));
  }

  // Calculate green
  if (temp <= 66) {
    green = temp;
    green = 99.4708025861 * Math.log(green) - 161.1195681661;
  } else {
    green = temp - 60;
    green = 288.1221695283 * Math.pow(green, -0.0755148492);
  }
  green = Math.max(0, Math.min(255, green));

  // Calculate blue
  if (temp >= 66) {
    blue = 255;
  } else if (temp <= 19) {
    blue = 0;
  } else {
    blue = temp - 10;
    blue = 138.5177312231 * Math.log(blue) - 305.0447927307;
    blue = Math.max(0, Math.min(255, blue));
  }

  return {
    r: Math.round(red),
    g: Math.round(green),
    b: Math.round(blue)
  };
}

/**
 * Convert kelvin to hex color
 */
export function kelvinToHex(kelvin: number): string {
  const { r, g, b } = kelvinToRgb(kelvin);
  const rgb = rgbValuesToInt(r, g, b);
  return rgbToHex(rgb);
}

/**
 * Get readable color name from RGB
 */
export function getColorName(rgb: number): string {
  const { r, g, b } = intToRgbValues(rgb);
  
  // Simple color classification
  if (r > 200 && g < 100 && b < 100) return 'Red';
  if (r < 100 && g > 200 && b < 100) return 'Green';
  if (r < 100 && g < 100 && b > 200) return 'Blue';
  if (r > 200 && g > 200 && b < 100) return 'Yellow';
  if (r > 200 && g < 100 && b > 200) return 'Magenta';
  if (r < 100 && g > 200 && b > 200) return 'Cyan';
  if (r > 200 && g > 200 && b > 200) return 'White';
  if (r < 100 && g < 100 && b < 100) return 'Black';
  
  return 'Custom';
}