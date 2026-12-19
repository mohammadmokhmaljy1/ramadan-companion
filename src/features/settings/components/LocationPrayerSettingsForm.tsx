import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import CountrySelect from '@/shared/components/CountrySelect';
import PrayerCalculationFields from '@/shared/components/PrayerCalculationFields';
import { useLocationPrayerForm } from '@/features/settings/hooks/useLocationPrayerForm';
import { useSaveLocationPrayerSettings } from '@/features/settings/hooks/useSaveLocationPrayerSettings';

export default function LocationPrayerSettingsForm() {
  const { i18n, t } = useTranslation();
  const { form, isLoading, isError, refetch } = useLocationPrayerForm();
  const saveSettings = useSaveLocationPrayerSettings();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await saveSettings.mutateAsync(values);
    } catch {
      // The mutation error is displayed by the form.
    }
  });

  if (isLoading) {
    return <p className="text-sm text-[#afc3ba]">{t('common.loading')}</p>;
  }

  if (isError) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-red-400">
          {t('settings.locationError')}
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="text-sm text-[#6CC4A1] underline"
        >
          {t('errors.retry')}
        </button>
      </div>
    );
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="space-y-5" dir={isArabic ? 'rtl' : 'ltr'}>
        <CountrySelect />

        <div className="space-y-2">
          <label htmlFor="city" className="block text-sm text-[#afc3ba]">
            {t('settings.city')}
          </label>

          <input
            id="city"
            {...form.register('city')}
            className="h-12 w-full rounded-xl border border-[#21463c] bg-[#0c2520] px-4 text-[#f4efe1] outline-none focus:border-[#367b65]"
          />

          {form.formState.errors.city && (
            <p role="alert" className="text-sm text-red-400">
              {t('settings.cityRequired')}
            </p>
          )}
        </div>

        <PrayerCalculationFields />

        {saveSettings.isError && (
          <p role="alert" className="text-sm text-red-400">
            {saveSettings.isError && (
              <p role="alert" className="text-sm text-red-400">
                {t('settings.locationError')}
              </p>
            )}

            {saveSettings.isSuccess && (
              <p role="status" className="text-sm text-[#6CC4A1]">
                {t('settings.locationSaved')}
              </p>
            )}
          </p>
        )}

        {saveSettings.isSuccess && (
          <p role="status" className="text-sm text-[#6CC4A1]">
            {saveSettings.isError && (
              <p role="alert" className="text-sm text-red-400">
                {t('settings.locationError')}
              </p>
            )}

            {saveSettings.isSuccess && (
              <p role="status" className="text-sm text-[#6CC4A1]">
                {t('settings.locationSaved')}
              </p>
            )}
          </p>
        )}

        <button
          type="submit"
          disabled={saveSettings.isPending || !form.formState.isDirty}
          className="h-11 rounded-xl bg-[#3fa580] px-6 font-medium text-[#0a1c17] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saveSettings.isPending ? t('common.loading') : t('common.save')}
        </button>
      </form>
    </FormProvider>
  );
}
