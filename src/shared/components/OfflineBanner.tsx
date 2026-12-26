import { WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

export function OfflineBanner() {
  const { t } = useTranslation();
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-[#d2a747]/30 bg-[#d2a747]/10 px-4 py-3 text-sm text-[#e2be69]"
    >
      <WifiOff className="size-4 shrink-0" />
      <span>{t('common.offline')}</span>
    </div>
  );
}
