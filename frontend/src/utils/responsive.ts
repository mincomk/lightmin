import { BREAKPOINTS } from './constants';

/**
 * Check if current viewport matches breakpoint
 */
export function useMediaQuery(breakpoint: keyof typeof BREAKPOINTS): boolean {
  if (typeof window === 'undefined') return false;
  
  return window.innerWidth >= BREAKPOINTS[breakpoint];
}

/**
 * Get current breakpoint name
 */
export function getCurrentBreakpoint(): keyof typeof BREAKPOINTS | 'XS' {
  if (typeof window === 'undefined') return 'XS';
  
  const width = window.innerWidth;
  
  if (width >= BREAKPOINTS.XL) return 'XL';
  if (width >= BREAKPOINTS.LG) return 'LG';
  if (width >= BREAKPOINTS.MD) return 'MD';
  if (width >= BREAKPOINTS.SM) return 'SM';
  
  return 'XS';
}

/**
 * Check if mobile viewport
 */
export function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < BREAKPOINTS.MD;
}

/**
 * Check if desktop viewport
 */
export function isDesktop(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= BREAKPOINTS.MD;
}