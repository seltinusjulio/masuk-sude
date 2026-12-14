import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { LogoMark } from './LogoMark';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';
import { Theme } from '../hooks/useTheme';
import { Language, translations } from '../i18n/translations';

interface HeaderProps {
  hasImages: boolean;
  onReset: () => void;
  theme: Theme;
  resolvedTheme: 'dark' | 'light';
  onSetTheme: (theme: Theme) => void;
  onToggleTheme: () => void;
  language: Language;
  onToggleLanguage: () => void;
  t: typeof translations['id'];
}

export const Header: React.FC<HeaderProps> = ({
  hasImages,
  onReset,
  theme,
  resolvedTheme,
  onSetTheme,
  onToggleTheme,
  language,
  onToggleLanguage,
  t,
}) => {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  useEffect(() => {
    if (!showPrivacyModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPrivacyModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPrivacyModal]);

  return (
    <>
      <header className="border-b border-[#E2E1DC] dark:border-[#242421] bg-[#F6F5F2]/95 dark:bg-[#0E0E0D]/95 sticky top-0 z-40 transition-colors duration-150">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Clean single-line brand wordmark (no taglines or pills) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <LogoMark size={28} />
            <span className="font-display text-[16px] sm:text-[17px] font-semibold tracking-tight text-[#141413] dark:text-[#F2F2EE] whitespace-nowrap shrink-0">
              {t.appTitle}
            </span>
          </div>

          {/* Zone 2: Clean typographic navigation & studio preferences */}
          <nav className="flex items-center gap-2 sm:gap-6">
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className={`${
                hasImages ? 'hidden md:inline-flex' : 'hidden sm:inline-flex'
              } text-xs font-medium text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] transition-colors cursor-pointer whitespace-nowrap shrink-0`}
            >
              {language === 'en' ? 'Privacy & Method' : 'Privasi & Cara Kerja'}
            </button>

            <span
              className={`${
                hasImages ? 'hidden md:inline' : 'hidden sm:inline'
              } text-[#D6D5CE] dark:text-[#2E2E2A]`}
              aria-hidden="true"
            >
              /
            </span>

            <div className="flex items-center gap-0.5 sm:gap-1">
              <LanguageToggle language={language} onToggle={onToggleLanguage} />
              <ThemeToggle
                theme={theme}
                resolvedTheme={resolvedTheme}
                onSetTheme={onSetTheme}
                onToggle={onToggleTheme}
              />
            </div>
          </nav>

          {/* Zone 3: Contextual Primary / Session Action */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <PWAInstallButton t={t} />

            {hasImages ? (
              <button
                type="button"
                onClick={onReset}
                className="h-8 px-2.5 sm:px-3 rounded-md border border-[#DEDCD6] dark:border-[#2B2B27] text-xs font-medium text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#C83E1D] dark:hover:text-[#E55635] hover:border-[#C83E1D]/40 dark:hover:border-[#E55635]/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.clearAll}
              </button>
            ) : (
              <span className="hidden md:inline-block text-xs text-[#8A8A83] dark:text-[#6E6E68] font-mono tabular-nums whitespace-nowrap shrink-0">
                {language === 'en' ? '100% Local Canvas' : '100% Lokal di Peramban'}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Privacy & Craft Specification Modal */}
      {showPrivacyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 cursor-pointer"
          onClick={() => setShowPrivacyModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-[#DEDCD6] dark:border-[#2B2B27] bg-[#FFFFFF] dark:bg-[#161614] p-6 sm:p-7 shadow-2xl cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-4 border-b border-[#E6E5E0] dark:border-[#262623]">
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-[#141413] dark:text-[#F2F2EE]">
                  {t.privacyInfoTitle}
                </h3>
                <p className="text-xs text-[#6E6E68] dark:text-[#8E8E86] mt-0.5">
                  {t.privacyInfoSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="p-1.5 rounded-md text-[#6E6E68] hover:text-[#141413] dark:hover:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#232320] transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#ECEBE7] dark:divide-[#242421] my-2">
              <div className="py-4 flex gap-4">
                <span className="font-mono text-xs text-[#D44424] dark:text-[#E55635] pt-0.5 tabular-nums shrink-0">
                  01
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                    {t.privacyItem1Title}
                  </h4>
                  <p className="text-xs text-[#5C5C57] dark:text-[#A3A39B] leading-relaxed mt-1">
                    {t.privacyItem1Desc}
                  </p>
                </div>
              </div>

              <div className="py-4 flex gap-4">
                <span className="font-mono text-xs text-[#D44424] dark:text-[#E55635] pt-0.5 tabular-nums shrink-0">
                  02
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                    {t.privacyItem2Title}
                  </h4>
                  <p className="text-xs text-[#5C5C57] dark:text-[#A3A39B] leading-relaxed mt-1">
                    {t.privacyItem2Desc}
                  </p>
                </div>
              </div>

              <div className="py-4 flex gap-4">
                <span className="font-mono text-xs text-[#D44424] dark:text-[#E55635] pt-0.5 tabular-nums shrink-0">
                  03
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                    {t.privacyItem3Title}
                  </h4>
                  <p className="text-xs text-[#5C5C57] dark:text-[#A3A39B] leading-relaxed mt-1">
                    {t.privacyItem3Desc}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E5E0] dark:border-[#262623] flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="w-full sm:w-auto px-5 py-2 rounded-md bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] font-medium text-xs hover:opacity-90 transition-opacity cursor-pointer"
              >
                {t.closeAndContinue}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
