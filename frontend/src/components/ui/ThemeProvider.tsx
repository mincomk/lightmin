import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Theme, ThemeContextType } from '../../types/ui';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme] = useState<Theme>('purple');

  const toggleTheme = () => {
    // Force purple mode - toggle disabled
  };

  useEffect(() => {
    // Save to localStorage
    localStorage.setItem('lightmin-theme', 'purple');
    
    // Update document class
    document.documentElement.classList.remove('light', 'dark', 'purple');
    document.documentElement.classList.add('purple');
  }, []);

  const value: ThemeContextType = {
    theme,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}