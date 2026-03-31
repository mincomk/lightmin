import { Card, Toggle, ErrorMessage, useTheme } from '../ui';
import { useMincoLight } from '../../hooks';

export function MincoLight() {
    const { theme } = useTheme();
    const { status, loading, error, toggleLight } = useMincoLight();

    const statusIndicatorClasses = [
        'inline-flex items-center gap-2 text-sm',
        theme === 'dark' ? 'text-gray-400' : theme === 'purple' ? 'text-indigo-400' : 'text-gray-600'
    ].join(' ');

    const statusDotClasses = [
        'w-2 h-2 rounded-full',
        status
            ? (theme === 'dark' ? 'bg-green-400' : theme === 'purple' ? 'bg-indigo-400' : 'bg-green-500')
            : (theme === 'dark' ? 'bg-gray-600' : theme === 'purple' ? 'bg-indigo-900' : 'bg-gray-400')
    ].join(' ');

    const handleToggle = async (newStatus: boolean) => {
        await toggleLight(newStatus);
    };

    return (
        <Card
            title="천장불"
            subtitle="켰다껐다"
            className="h-fit"
        >
            <div className="space-y-4">
                {/* Status Indicator */}
                <div className={statusIndicatorClasses}>
                    <span className={statusDotClasses} />
                    <span>
                        {loading ? 'Updating...' : status ? 'On' : 'Off'}
                    </span>
                </div>

                {/* Main Toggle */}
                <div className="flex items-center justify-between py-2">
                    <span className={`font-medium ${theme === 'dark' || theme === 'purple' ? 'text-gray-200' : 'text-gray-800'}`}>
                        Power
                    </span>
                    <Toggle
                        checked={status}
                        onChange={handleToggle}
                        disabled={loading}
                        size="lg"
                    />
                </div>

                {/* Error Message */}
                {error && (
                    <ErrorMessage
                        error={error}
                        onRetry={() => toggleLight(status)}
                    />
                )}

                {/* Light Status Display */}
                <div className={`text-center py-4 rounded-lg border-2 border-dashed transition-all duration-300 ${status
                        ? (theme === 'dark'
                            ? 'border-yellow-600/50 bg-yellow-900/20 text-yellow-300'
                            : theme === 'purple'
                            ? 'border-indigo-500/50 bg-indigo-900/30 text-indigo-200'
                            : 'border-yellow-500/50 bg-yellow-50 text-yellow-700')
                        : (theme === 'dark'
                            ? 'border-gray-700 bg-gray-800/50 text-gray-500'
                            : theme === 'purple'
                            ? 'border-indigo-800/50 bg-indigo-950/50 text-indigo-400'
                            : 'border-gray-300 bg-gray-100 text-gray-600')
                    }`}>
                    <div className="text-2xl mb-1">
                        {status ? '💡' : '🌙'}
                    </div>
                    <div className="text-sm font-medium">
                        {status ? 'Light is On' : 'Light is Off'}
                    </div>
                </div>
            </div>
        </Card>
    );
}
