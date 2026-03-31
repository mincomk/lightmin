import { useState } from 'react';
import { Card, Toggle, ErrorMessage, useTheme } from '../ui';
import { BrightnessSlider, MiLampColor, TransitionControls } from '../controls';
import { useMiLamp, useTransitionSpeed, useValueSync } from '../../hooks';
import type { MiLampColorMode } from '../../types/lights';

export function MiLamp() {
    const { theme } = useTheme();
    const { currentMs } = useTransitionSpeed();
    const {
        power,
        brightness,
        color,
        loading,
        error,
        togglePower,
        setBrightness,
        setColor
    } = useMiLamp();

    // Independent slider states - initialized once and managed by sliders themselves
    const [sliderBrightness, setSliderBrightness] = useState(brightness);
    const [sliderColor, setSliderColor] = useState(color);

    // Background sync for brightness - always enabled but conditionally executed
    useValueSync({
        currentValue: brightness,
        targetValue: sliderBrightness,
        onSync: (newBrightness) => {
            console.log('MiLamp: Syncing brightness to API', { newBrightness });
            setBrightness(newBrightness, currentMs);
        },
        enabled: power && !loading, // Conditional execution, not conditional call
        intervalMs: 300,
        debounceMs: 800
    });

    // Background sync for color - always enabled but conditionally executed
    useValueSync({
        currentValue: JSON.stringify(color),
        targetValue: JSON.stringify(sliderColor),
        onSync: () => {
            console.log('MiLamp: Syncing color to API', { sliderColor });
            setColor(sliderColor, currentMs);
        },
        enabled: power && !loading, // Conditional execution, not conditional call
        intervalMs: 300,
        debounceMs: 800
    });

    const statusIndicatorClasses = [
        'inline-flex items-center gap-2 text-sm',
        theme === 'dark' ? 'text-gray-400' : theme === 'purple' ? 'text-indigo-400' : 'text-gray-600'
    ].join(' ');

    const statusDotClasses = [
        'w-2 h-2 rounded-full',
        power
            ? (theme === 'dark' ? 'bg-blue-400' : theme === 'purple' ? 'bg-indigo-400' : 'bg-blue-500')
            : (theme === 'dark' ? 'bg-gray-600' : theme === 'purple' ? 'bg-indigo-900' : 'bg-gray-400')
    ].join(' ');

    const sectionClasses = [
        'space-y-4 p-4 rounded-lg border',
        theme === 'dark' ? 'border-gray-700 bg-gray-800/30' : theme === 'purple' ? 'border-indigo-800 bg-indigo-900/30' : 'border-gray-200 bg-gray-50'
    ].join(' ');

    const handlePowerToggle = async (newPower: boolean) => {
        await togglePower(newPower, currentMs);
    };

    const handleBrightnessChange = (newBrightness: number) => {
        setSliderBrightness(newBrightness);
    };

    const handleColorChange = (newColor: MiLampColorMode) => {
        setSliderColor(newColor);
    };

    return (
        <Card
            title="무드등 1"
            subtitle="바보"
            className="h-fit"
        >
            <div className="space-y-6">
                {/* Status Indicator */}
                <div className={statusIndicatorClasses}>
                    <span className={statusDotClasses} />
                    <span>
                        {loading ? 'Updating...' : power ? `On (${brightness}%)` : 'Off'}
                    </span>
                </div>

                {/* Power Toggle */}
                <div className="flex items-center justify-between py-2">
                    <span className={`font-medium ${theme === 'dark' || theme === 'purple' ? 'text-gray-200' : 'text-gray-800'}`}>
                        Power
                    </span>
                    <Toggle
                        checked={power}
                        onChange={handlePowerToggle}
                        disabled={loading}
                        size="lg"
                    />
                </div>

                {/* Error Message */}
                {error && (
                    <ErrorMessage
                        error={error}
                        onRetry={() => togglePower(power, currentMs)}
                    />
                )}

                {/* Controls - only show when powered on */}
                {power && (
                    <>
                        {/* Transition Controls */}
                        <div className={sectionClasses}>
                            <TransitionControls />
                        </div>

                        {/* Brightness Control */}
                        <div className={sectionClasses}>
                            <BrightnessSlider
                                value={sliderBrightness}
                                onChange={handleBrightnessChange}
                                disabled={loading}
                            />
                        </div>

                        {/* Color Control */}
                        <div className={sectionClasses}>
                            <MiLampColor
                                color={sliderColor}
                                onChange={handleColorChange}
                                disabled={loading}
                            />
                        </div>
                    </>
                )}

                {/* Lamp Status Display */}
                <div className={`text-center py-4 rounded-lg border-2 border-dashed transition-all duration-300 ${power
                        ? (theme === 'dark'
                            ? 'border-blue-600/50 bg-blue-900/20 text-blue-300'
                            : theme === 'purple'
                            ? 'border-indigo-500/50 bg-indigo-900/40 text-indigo-200'
                            : 'border-blue-500/50 bg-blue-50 text-blue-700')
                        : (theme === 'dark'
                            ? 'border-gray-700 bg-gray-800/50 text-gray-500'
                            : theme === 'purple'
                            ? 'border-indigo-800/50 bg-indigo-950/50 text-indigo-400'
                            : 'border-gray-300 bg-gray-100 text-gray-600')
                    }`}>
                    <div className="text-2xl mb-1">
                        {power ? '🌈' : '🌙'}
                    </div>
                    <div className="text-sm font-medium">
                        {power ? `Lamp is On (${brightness}%)` : 'Lamp is Off'}
                    </div>
                    {power && color && (
                        <div className="text-xs mt-1 opacity-75">
                            {color.mode === 'temperature'
                                ? `${color.kelvin}K`
                                : `RGB ${color.rgb?.toString(16).padStart(6, '0').toUpperCase()}`
                            }
                        </div>
                    )}
                </div>
            </div>
        </Card>
    );
}
