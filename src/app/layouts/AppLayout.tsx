import { Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import MobileBottomNavigation from '@/app/components/MobileBottomNavigation';

import MainNavigation from '@/app/components/MainNavigation';
import { LanguageSwitcher } from '@/shared/components/LanguageSwitcher';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/features/auth/context/useAuth';
import { OfflineBanner } from '@/shared/components/OfflineBanner';

export default function AppLayout() {
  const { t } = useTranslation();
  const { logout } = useAuth();

  return (
    <div className="bg-background text-foreground flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="border-border-subtle bg-card hidden w-64 shrink-0 border-e p-4 md:block">
        <h1 className="text-gold-400 mb-8 text-xl font-bold">{t('common.appName')}</h1>

        <MainNavigation />
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <OfflineBanner />

        <header className="border-border-subtle flex items-center justify-end gap-4 border-b p-4">
          <button
            type="button"
            onClick={() => {
              void logout().catch(() => undefined);
            }}
            className="text-muted-foreground hover:bg-secondary hover:text-foreground flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors"
          >
            <LogOut size={18} />
            <span>{t('common.logout')}</span>
          </button>

          <LanguageSwitcher />
        </header>
        <main className="min-w-0 flex-1 p-4 pb-24 md:p-8 md:pb-8">
          <Outlet />
        </main>
      </div>
      <MobileBottomNavigation />
    </div>
  );
}
