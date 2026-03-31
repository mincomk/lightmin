// UI Component Types

export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface SliderProps extends BaseComponentProps {
  min: number;
  max: number;
  value: number;
  onChange?: (value: number) => void;
  step?: number;
  disabled?: boolean;
  label?: string;
  showValue?: boolean;
}

export interface ToggleProps extends BaseComponentProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export interface CardProps extends BaseComponentProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export interface TabsProps extends BaseComponentProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tab: string) => void;
}

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

// Theme types
export type Theme = 'light' | 'dark' | 'purple';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}