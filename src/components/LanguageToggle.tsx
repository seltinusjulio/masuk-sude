import React from 'react';
import { Language } from '../i18n/translations';

interface LanguageToggleProps {
  language: Language;
  onToggle: () => void;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ language, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="h-8 px-2 rounded-md text-xs font-mono tabular-nums tracking-tight text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#1F1F1C] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D44424]"
      title={language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
      aria-label="Pilih Bahasa"
    >
      <span className={language === 'id' ? 'text-[#141413] dark:text-[#F2F2EE] font-medium' : 'opacity-50'}>ID</span>
      <span className="mx-1 opacity-30">/</span>
      <span className={language === 'en' ? 'text-[#141413] dark:text-[#F2F2EE] font-medium' : 'opacity-50'}>EN</span>
    </button>
  );
};
