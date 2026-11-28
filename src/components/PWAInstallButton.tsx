import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { isTauri } from '../utils/platform';

interface PWAInstallButtonProps {
  t?: {
    installApp: string;
    installIOS: string;
    installIOSTitle: string;
    installIOSStep1: string;
    installIOSStep2: string;
    installIOSStep3: string;
    understood: string;
  };
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ t }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowIOSGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showIOSGuide]);

  if (isTauri() || isInstalled) {
    return null;
  }

  const labelInstall = t?.installApp || 'Pasang Aplikasi';
  const labelIOS = t?.installIOS || 'Pasang di iOS';
  const titleIOSTitle = t?.installIOSTitle || 'Pasang di iPhone / iPad';
  const step1 = t?.installIOSStep1 || 'Tekan tombol Bagikan (Share) di bilah navigasi Safari.';
  const step2 = t?.installIOSStep2 || 'Gulir ke bawah lalu pilih Tambah ke Layar Utama (Add to Home Screen).';
  const step3 = t?.installIOSStep3 || 'Aplikasi Masuk Sude siap dibuka langsung seperti aplikasi native tanpa perlu koneksi internet!';
  const labelUnderstood = t?.understood || 'Mengerti';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
        title={labelInstall}
      >
        <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>{labelInstall}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#DEDCD6] dark:border-[#2B2B27] text-xs font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#1F1F1C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{labelIOS}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 cursor-pointer"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-lg border border-[#DEDCD6] dark:border-[#2B2B27] bg-[#FFFFFF] dark:bg-[#161614] p-6 shadow-2xl cursor-default"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E5E0] dark:border-[#262623]">
                <h3 className="font-display text-base font-semibold text-[#141413] dark:text-[#F2F2EE]">
                  {titleIOSTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-md text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 divide-y divide-[#ECEBE7] dark:divide-[#242421] text-sm text-[#5C5C57] dark:text-[#A3A39B]">
                <li className="py-3 flex gap-3">
                  <span className="font-mono text-xs text-[#D44424] dark:text-[#E55635] pt-0.5 tabular-nums">01</span>
                  <p>{step1}</p>
                </li>
                <li className="py-3 flex gap-3">
                  <span className="font-mono text-xs text-[#D44424] dark:text-[#E55635] pt-0.5 tabular-nums">02</span>
                  <p>{step2}</p>
                </li>
                <li className="py-3 flex gap-3">
                  <span className="font-mono text-xs text-[#D44424] dark:text-[#E55635] pt-0.5 tabular-nums">03</span>
                  <p>{step3}</p>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-md bg-[#141413] dark:bg-[#F2F2EE] py-2.5 text-xs font-medium text-[#F6F5F2] dark:text-[#141413] hover:opacity-90 transition-opacity cursor-pointer"
              >
                {labelUnderstood}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
