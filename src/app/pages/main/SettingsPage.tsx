import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/context/useAuth';
import AccountSettingsForm from '@/features/settings/components/AccountSettingsForm';
import ChangePasswordForm from '@/features/settings/components/ChangePasswordForm';
import LocationPrayerSettingsForm from '@/features/settings/components/LocationPrayerSettingsForm';
import NotificationSettingsForm from '@/features/notifications/components/NotificationSettingsForm';

type SettingsSection = 'account' | 'location' | 'reminders';

export default function SettingsPage() {
  const { i18n, t } = useTranslation();
  const { logout } = useAuth();
  const [activeSection, setActiveSection] = useState<SettingsSection>('account');

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const sections: {
    id: SettingsSection;
    label: string;
  }[] = [
    {
      id: 'account',
      label: t('settings.account'),
    },
    {
      id: 'location',
      label: t('settings.location'),
    },
    {
      id: 'reminders',
      label: t('settings.reminders.tab'),
    },
  ];

  return (
    <main
      className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <h1 className="text-2xl font-bold text-[#f4efe1]">{t('settings.title')}</h1>

      <nav
        role="tablist"
        aria-label={t('settings.title')}
        className="inline-flex flex-wrap gap-1 rounded-xl border border-[#1c3d34] bg-[#0e2620] p-1"
      >
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            role="tab"
            aria-selected={activeSection === section.id}
            onClick={() => setActiveSection(section.id)}
            className={`min-h-9 rounded-lg px-4 text-xs font-medium transition-colors sm:text-sm ${
              activeSection === section.id
                ? 'bg-[#1a4338] text-[#f4efe1]'
                : 'text-[#8fa89e] hover:text-[#dce8e2]'
            }`}
          >
            {section.label}
          </button>
        ))}
      </nav>
      {activeSection === 'account' ? (
        <section role="tabpanel" className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#1d3f36] bg-[#102923] p-5 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#1b3a32] pb-3.5">
              <h2 className="text-base font-semibold text-[#f4efe1]">{t('settings.account')}</h2>
              <span className="h-2.5 w-2.5 rounded-full bg-[#c89d3c]" aria-hidden="true" />
            </div>

            <AccountSettingsForm />
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="space-y-4 rounded-2xl border border-[#1d3f36] bg-[#102923] p-5">
              <div className="flex items-center justify-between border-b border-[#1b3a32] pb-3.5">
                <h3 className="text-base font-semibold text-[#f4efe1]">
                  {t('settings.changePassword')}
                </h3>
                <span className="h-2.5 w-2.5 rounded-full bg-[#c89d3c]" aria-hidden="true" />
              </div>

              <ChangePasswordForm />
            </div>

            <div className="rounded-2xl border border-[#1d3f36] bg-[#102923] p-5">
              <button
                type="button"
                onClick={() => void logout()}
                className="h-11 w-full rounded-xl bg-[#e06d53] px-5 text-sm font-semibold text-[#160b08] transition-opacity hover:opacity-90"
              >
                {t('settings.logout')}
              </button>
            </div>
          </div>
        </section>
      ) : activeSection === 'location' ? (
        <section
          role="tabpanel"
          className="space-y-5 rounded-2xl border border-[#1d3f36] bg-[#102923] p-5"
        >
          <h2 className="text-lg font-semibold text-[#f4efe1]">{t('settings.location')}</h2>

          <LocationPrayerSettingsForm />
        </section>
      ) : (
        <section
          role="tabpanel"
          className="space-y-5 rounded-2xl border border-[#1d3f36] bg-[#102923] p-5"
        >
          <NotificationSettingsForm />
        </section>
      )}
    </main>
  );
}
