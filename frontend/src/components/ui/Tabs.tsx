import { useState } from 'react';
import type { TabsProps } from '../../types/ui';
import { useTheme } from './ThemeProvider';

export function Tabs({
  tabs,
  activeTab,
  onChange,
  className = '',
  children,
  ...props
}: TabsProps) {
  const { theme } = useTheme();
  const [focusedTab, setFocusedTab] = useState<string | null>(null);

  const containerClasses = [
    'space-y-4',
    className
  ].join(' ');

  const tabListClasses = [
    'flex border-b',
    theme === 'dark' ? 'border-gray-700' : theme === 'purple' ? 'border-indigo-800' : 'border-gray-200'
  ].join(' ');

  const getTabClasses = (tabId: string) => [
    'px-4 py-2 text-sm font-medium transition-all duration-200',
    'border-b-2 focus:outline-none',
    activeTab === tabId
      ? (theme === 'dark'
          ? 'text-blue-400 border-blue-400'
          : theme === 'purple'
          ? 'text-indigo-400 border-indigo-400'
          : 'text-blue-600 border-blue-500')
      : (theme === 'dark'
          ? 'text-gray-400 border-transparent hover:text-gray-300 hover:border-gray-600'
          : theme === 'purple'
          ? 'text-indigo-400/60 border-transparent hover:text-indigo-300 hover:border-indigo-700'
          : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'),
    focusedTab === tabId
      ? (theme === 'dark' ? 'ring-2 ring-blue-500' : theme === 'purple' ? 'ring-2 ring-indigo-500' : 'ring-2 ring-blue-400')
      : ''
  ].join(' ');

  const contentClasses = [
    'mt-4',
    theme === 'dark' ? 'text-gray-200' : theme === 'purple' ? 'text-indigo-100' : 'text-gray-800'
  ].join(' ');

  return (
    <div className={containerClasses} {...props}>
      <div className={tabListClasses} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={getTabClasses(tab.id)}
            onClick={() => onChange(tab.id)}
            onFocus={() => setFocusedTab(tab.id)}
            onBlur={() => setFocusedTab(null)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      <div className={contentClasses}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            id={`panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
            className={activeTab === tab.id ? 'block' : 'hidden'}
          >
            {tab.content}
          </div>
        ))}
      </div>
      
      {children}
    </div>
  );
}