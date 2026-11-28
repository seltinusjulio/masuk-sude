import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { isTauri } from '../utils/platform';

interface OfflineIndicatorProps {
  text?: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ text }) => {
  const isOnline = useOnlineStatus();

  if (isTauri() || isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-[#DEDCD6] dark:border-[#33332E] bg-[#141413] text-[#F2F2EE] px-3 py-2 text-xs shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#E55635] shrink-0" />
      <span>{text || 'Mode Offline Aktif · Semua pemrosesan tetap berjalan 100% lokal'}</span>
    </div>
  );
};
