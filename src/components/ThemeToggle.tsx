import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { Theme } from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: Theme;
  resolvedTheme: 'dark' | 'light';
  onSetTheme: (theme: Theme) => void;
  onToggle: () => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  resolvedTheme,
  onToggle,
}) => {
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center justify-center h-8 w-8 rounded-md text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#1F1F1C] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D44424]"
      title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
      aria-label="Ganti Tema"
    >
      {isDark ? (
        <Sun className="w-4 h-4" strokeWidth={1.75} />
      ) : (
        <Moon className="w-4 h-4" strokeWidth={1.75} />
      )}
    </button>
  );
};
