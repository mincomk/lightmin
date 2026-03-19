import { useState, useCallback } from 'react';
import type { TransitionSettings } from '../types/lights';
import { TRANSITION_PRESETS } from '../utils/constants';

export function useTransitionSpeed() {
  const [settings, setSettings] = useState<TransitionSettings>({
    mode: 'smooth',
    customMs: TRANSITION_PRESETS.SMOOTH
  });

  const getCurrentMs = useCallback((): number => {
    switch (settings.mode) {
      case 'instant':
        return TRANSITION_PRESETS.INSTANT;
      case 'smooth':
        return TRANSITION_PRESETS.SMOOTH;
      case 'custom':
        return settings.customMs || TRANSITION_PRESETS.SMOOTH;
      default:
        return TRANSITION_PRESETS.SMOOTH;
    }
  }, [settings]);

  const setMode = useCallback((mode: TransitionSettings['mode']) => {
    setSettings(prev => ({ ...prev, mode }));
  }, []);

  const setCustomMs = useCallback((ms: number) => {
    setSettings(prev => ({ ...prev, customMs: ms }));
  }, []);

  const setTransitionSettings = useCallback((newSettings: Partial<TransitionSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  return {
    settings,
    currentMs: getCurrentMs(),
    setMode,
    setCustomMs,
    setSettings: setTransitionSettings
  };
}